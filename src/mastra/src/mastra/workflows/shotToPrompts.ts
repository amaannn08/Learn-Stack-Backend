import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { promptAgent } from "../agents/promptAgent";

const shotSchema = z.object({
  id: z.string(),
  scene_id: z.string(),
  duration: z.number().min(5).max(8),
  visual: z.string(),
  camera_framing: z.string(),
  camera_motion: z.string(),
  emotion: z.string(),
  dialogue: z.string(),
  continuity_hint: z.string(),
});

const promptBundleSchema = z.object({
  shot_id: z.string(),
  image_prompt: z.string(),
  video_prompt: z.string(),
});

const generatePromptStep = createStep({
  id: "shot-to-prompts",
  inputSchema: z.object({
    shot: shotSchema,
  }),
  outputSchema: z.object({
    prompt_bundle: promptBundleSchema,
  }),
  execute: async ({ inputData }) => {
    const agentInput = JSON.stringify(inputData.shot);
    const res = await promptAgent.generate(agentInput);
    const rawText = res.text.trim();
    const normalizedJson = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
    const parsed = JSON.parse(normalizedJson);

    return {
      prompt_bundle: {
        shot_id: inputData.shot.id,
        image_prompt: parsed.image_prompt,
        video_prompt: parsed.video_prompt,
      },
    };
  },
});

export const promptWorkflow = createWorkflow({
  id: "shot-to-prompts",
  inputSchema: z.object({
    shot: shotSchema,
  }),
  outputSchema: z.object({
    prompt_bundle: promptBundleSchema,
  }),
}).then(generatePromptStep);

promptWorkflow.commit();
