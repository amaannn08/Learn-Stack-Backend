import { createStep, createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { shotAgent } from "../agents/shotAgent";

const sceneSchema = z.object({
  id: z.string(),
  summary: z.string(),
  location: z.string(),
  time_of_day: z.string(),
  emotion: z.string(),
});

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

const splitShotsStep = createStep({
  id: "split-shots",
  inputSchema: z.object({
    scene: sceneSchema,
    previous_scene_summary: z.string().optional(),
  }),
  outputSchema: z.object({
    shots: z.array(shotSchema),
  }),
  execute: async ({ inputData }) => {
    const agentInput = JSON.stringify(inputData);
    const res = await shotAgent.generate(agentInput);
    const rawText = res.text.trim();
    const normalizedJson = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    return {
      shots: JSON.parse(normalizedJson),
    };
  },
});

export const shotWorkflow = createWorkflow({
  id: "scene-to-shots",
  inputSchema: z.object({
    scene: sceneSchema,
    previous_scene_summary: z.string().optional(),
  }),
  outputSchema: z.object({
    shots: z.array(shotSchema),
  }),
}).then(splitShotsStep);

shotWorkflow.commit();
