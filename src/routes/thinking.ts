import { Router } from 'express';
import { generateImageFromPrompt, generateVideoFromPrompt } from '../services/gemini';

const thinkingRoutes = Router();
const MASTRA_BASE_URL = 'http://localhost:4111/api/workflows';
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1500;

async function runWorkflowWithRetry(workflowId: string, inputData: unknown) {
  let lastFailure: unknown = null;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const response = await fetch(`${MASTRA_BASE_URL}/${workflowId}/start-async`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputData }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText);
    }

    const result = await response.json();
    if (result?.status !== 'failed') {
      return result;
    }

    const failureText = JSON.stringify(result);
    const isHighDemandError =
      failureText.includes('AI_APICallError') && failureText.toLowerCase().includes('high demand');

    if (!isHighDemandError || attempt === MAX_RETRIES) {
      throw new Error(JSON.stringify({ error: 'Workflow failed', details: result }));
    }

    lastFailure = result;
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt));
  }

  throw new Error(JSON.stringify({ error: 'Workflow failed', details: lastFailure }));
}

thinkingRoutes.post('/scenes', async (req, res) => {
  try {
    const { script } = req.body;
    if (typeof script !== 'string' || !script.trim()) {
      return res.status(400).json({ error: 'script must be a non-empty string' });
    }

    const result = await runWorkflowWithRetry('sceneWorkflow', { script: script.trim() });
    return res.json({ result: result?.result ?? result });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

thinkingRoutes.post('/shots', async (req, res) => {
  try {
    const { scene, previous_scene_summary } = req.body;
    if (!scene || typeof scene !== 'object') {
      return res.status(400).json({ error: 'scene must be an object' });
    }

    const result = await runWorkflowWithRetry('shotWorkflow', { scene, previous_scene_summary });
    return res.json({ result: result?.result ?? result });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

thinkingRoutes.post('/prompts', async (req, res) => {
  try {
    const { shot } = req.body;
    if (!shot || typeof shot !== 'object') {
      return res.status(400).json({ error: 'shot must be an object' });
    }

    const result = await runWorkflowWithRetry('promptWorkflow', { shot });
    return res.json({ result: result?.result ?? result });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

thinkingRoutes.post('/images', async (req, res) => {
  try {
    const { shot_id, image_prompt } = req.body;
    if (typeof shot_id !== 'string' || typeof image_prompt !== 'string') {
      return res.status(400).json({ error: 'shot_id and image_prompt are required strings' });
    }
    const trimmedShotId = shot_id.trim();
    const trimmedPrompt = image_prompt.trim();
    if (!trimmedShotId || !trimmedPrompt) {
      return res.status(400).json({ error: 'shot_id and image_prompt are required non-empty strings' });
    }

    const image = await generateImageFromPrompt(trimmedPrompt);
    return res.json({ result: { shot_id: trimmedShotId, ...image } });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

thinkingRoutes.post('/videos', async (req, res) => {
  try {
    const { shot_id, video_prompt, duration } = req.body;
    if (typeof shot_id !== 'string' || typeof video_prompt !== 'string') {
      return res.status(400).json({ error: 'shot_id and video_prompt are required strings' });
    }

    const video = await generateVideoFromPrompt();
    return res.json({ result: { shot_id, duration, video_prompt, ...video } });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

// Backward compatibility for existing frontend call path.
thinkingRoutes.post('/sceneGenerate', async (req, res) => {
  try {
    const { script } = req.body;
    if (typeof script !== 'string' || !script.trim()) {
      return res.status(400).json({ error: 'script must be a non-empty string' });
    }

    const result = await runWorkflowWithRetry('sceneWorkflow', { script: script.trim() });
    return res.json({ result: result?.result ?? result });
  } catch (error) {
    return res.status(500).json({ error: (error as Error).message });
  }
});

export default thinkingRoutes;