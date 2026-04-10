// src/mastra/workflows/scriptToScenes.ts
import { createWorkflow, createStep } from "@mastra/core/workflows";
import { z } from "zod";
import { sceneAgent } from "../agents/sceneAgent";

const splitScenesStep = createStep({
  id: "split-scenes",
  inputSchema: z.object({ script: z.string() }),
  outputSchema: z.object({
    scenes: z.array(
      z.object({
        scene: z.number(),
        visual: z.string(),
        voiceover: z.string(),
        duration: z.string(),
      })
    ),
  }),
  execute: async ({ inputData }) => {
    const res = await sceneAgent.generate(inputData.script);

    return {
      scenes: JSON.parse(res.text), // ensure valid JSON
    };
  },
});

export const sceneWorkflow = createWorkflow({
  id: "script-to-scenes",
  inputSchema: z.object({ script: z.string() }),
  outputSchema: z.object({
    scenes: z.array(z.any()),
  }),
})
  .then(splitScenesStep);

sceneWorkflow.commit();