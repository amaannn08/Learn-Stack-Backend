import '../../../loadEnv';
import { Mastra } from '@mastra/core/mastra';
import { weatherWorkflow } from './workflows/weather-workflow';
import { weatherAgent } from './agents/weather-agent';
import { sceneAgent } from './agents/sceneAgent';
import { sceneWorkflow } from './workflows/scriptToScenes';
import { shotAgent } from './agents/shotAgent';
import { promptAgent } from './agents/promptAgent';
import { shotWorkflow } from './workflows/sceneToShots';
import { promptWorkflow } from './workflows/shotToPrompts';

const GOOGLE_GENERATIVE_AI_API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

if (!GOOGLE_GENERATIVE_AI_API_KEY) {
  throw new Error('GOOGLE_GENERATIVE_AI_API_KEY is not set');
}

export const mastra = new Mastra({
  workflows: { sceneWorkflow, shotWorkflow, promptWorkflow, weatherWorkflow },
  agents: { sceneAgent, shotAgent, promptAgent, weatherAgent },
});
