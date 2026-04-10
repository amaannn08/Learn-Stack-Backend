import { Agent } from "@mastra/core/agent";

const yourLLM = "google/gemini-2.5-flash";
const prompt = `You are generating prompts for AI image and video models.

Given a shot, generate:
1. image_prompt -> detailed cinematic frame
2. video_prompt -> motion + action

Rules:
- Keep character and environment consistent
- Use continuity_hint
- Image = static composition
- Video = motion + camera movement

Output JSON only.`;

export const promptAgent = new Agent({
  name: "prompt-agent",
  instructions: prompt,
  model: yourLLM,
});
