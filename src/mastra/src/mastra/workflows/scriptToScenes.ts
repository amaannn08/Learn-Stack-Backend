import { createWorkflow, createStep } from "@mastra/core/workflows";
import { z } from "zod";
import { sceneAgent } from "../agents/sceneAgent";

const splitScenesStep = createStep({
  id: "split-scenes",
  inputSchema: z.object({ script: z.string() }),
  outputSchema: z.object({
    scenes: z.array(
      z.object({
        id: z.string(),
        summary: z.string(),
        location: z.string(),
        time_of_day: z.string(),
        emotion: z.string(),
      })
    ),
  }),
  execute: async ({ inputData }) => {
    const res = await sceneAgent.generate(inputData.script);
    const rawText = res.text.trim();
    const normalizedJson = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    return {
      scenes: JSON.parse(normalizedJson), // tolerate fenced JSON responses
    };
  },
});

export const sceneWorkflow = createWorkflow({
  id: "script-to-scenes",
  inputSchema: z.object({ script: z.string() }),
  outputSchema: z.object({
    scenes: z.array(
      z.object({
        id: z.string(),
        summary: z.string(),
        location: z.string(),
        time_of_day: z.string(),
        emotion: z.string(),
      })
    ),
  }),
})
  .then(splitScenesStep);

sceneWorkflow.commit();