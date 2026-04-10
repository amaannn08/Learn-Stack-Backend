// src/mastra/agents/sceneAgent.ts
import { Agent } from "@mastra/core/agent";

const yourLLM = "google/gemini-3.1-pro";
const prompt = `Break the given script into video scenes.

    For each scene return:
    - scene number
    - scene description
    - scene dialogue text
    - scene visual description
    - scene estimated duration (in seconds between 3-8 seconds)
  Return strictly in JSON array format.
`;



export const sceneAgent = new Agent({
  name: "scene-agent",
  instructions: prompt,
  model: yourLLM,
});