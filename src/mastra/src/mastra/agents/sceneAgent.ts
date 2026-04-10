import { Agent } from "@mastra/core/agent";

const yourLLM = "google/gemini-2.5-flash";
const prompt = `You are a screenplay analyst.

Break the following script into scenes.

Rules:
- A scene changes when location, time, or major action changes
- Each scene should have a clear narrative purpose
- Keep scenes logically grouped (not too short)

For each scene return:
- id
- summary
- location
- time_of_day
- emotion

Output JSON array only.
`;

export const sceneAgent = new Agent({
  name: "scene-agent",
  instructions: prompt,
  model: yourLLM,
});