'use server';
/**
 * @fileOverview An AI agent that analyzes emergency alerts and suggests optimal response actions and nearest resources.
 *
 * - aiPoweredResponseSuggestion - A function that handles the AI-powered response suggestion process.
 * - AiPoweredResponseSuggestionInput - The input type for the aiPoweredResponseSuggestion function.
 * - AiPoweredResponseSuggestionOutput - The return type for the aiPoweredResponseSuggestion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiPoweredResponseSuggestionInputSchema = z.object({
  alertType: z.enum(['Fire', 'Crime', 'Medical']).describe('The type of emergency alert: Fire (Orange), Crime (Blue), or Medical (Red).'),
  location: z.string().describe('The precise geographical location of the emergency, e.g., "123 Main St, Anytown, USA" or "Lat: 34.0522, Lon: -118.2437".'),
});
export type AiPoweredResponseSuggestionInput = z.infer<typeof AiPoweredResponseSuggestionInputSchema>;

const AiPoweredResponseSuggestionOutputSchema = z.object({
  suggestedActions: z.array(z.string()).describe('A list of recommended immediate actions for the dispatcher based on the alert type and location.'),
  nearestResources: z.array(z.object({
    type: z.string().describe('The type of resource (e.g., "Fire Station", "Police Precinct", "Hospital").'),
    name: z.string().describe('The name of the resource (e.g., "Station 5", "Central Precinct", "Community Hospital").'),
    distance: z.string().describe('The approximate distance to the resource (e.g., "1.2 miles", "3 km").'),
  })).describe('A list of nearest available resources relevant to the emergency type, including their name and approximate distance.'),
});
export type AiPoweredResponseSuggestionOutput = z.infer<typeof AiPoweredResponseSuggestionOutputSchema>;

/**
 * Mock tool to simulate finding nearest emergency resources.
 * In a real application, this would interact with a database or external API.
 */
const findNearestResource = ai.defineTool(
  {
    name: 'findNearestResource',
    description: 'Finds the nearest available emergency resources based on alert type and location.',
    inputSchema: z.object({
      alertType: z.enum(['Fire', 'Crime', 'Medical']).describe('The type of emergency alert.'),
      location: z.string().describe('The geographical location of the emergency.'),
    }),
    outputSchema: z.array(z.object({
      type: z.string().describe('The type of resource (e.g., "Fire Station", "Police Precinct", "Hospital").'),
      name: z.string().describe('The name of the resource (e.g., "Station 5", "Central Precinct", "Community Hospital").'),
      distance: z.string().describe('The approximate distance to the resource (e.g., "1.2 miles", "3 km").'),
    })),
  },
  async ({ alertType, location }) => {
    // Simulate API call or database query to find resources
    console.log(`Tool: Searching for nearest resources for ${alertType} at ${location}`);
    if (alertType === 'Fire') {
      return [
        { type: 'Fire Station', name: 'Station 12', distance: '1.2 miles' },
        { type: 'Fire Engine', name: 'Engine 4', distance: '0.8 miles' },
      ];
    } else if (alertType === 'Crime') {
      return [
        { type: 'Police Precinct', name: 'Downtown Precinct', distance: '0.8 miles' },
        { type: 'Patrol Unit', name: 'Unit 301', distance: '0.5 miles' },
      ];
    } else if (alertType === 'Medical') {
      return [
        { type: 'Hospital', name: 'General Hospital', distance: '2.1 miles' },
        { type: 'Ambulance', name: 'Medic 7', distance: '0.7 miles' },
      ];
    }
    return [];
  }
);

const aiPoweredResponseSuggestionPrompt = ai.definePrompt({
  name: 'aiPoweredResponseSuggestionPrompt',
  input: { schema: AiPoweredResponseSuggestionInputSchema },
  output: { schema: AiPoweredResponseSuggestionOutputSchema },
  tools: [findNearestResource],
  system: `You are an AI assistant for an emergency dispatcher. Your task is to analyze incoming emergency alerts and suggest optimal response actions and identify nearest available resources. Use the 'findNearestResource' tool to get information about available resources. Be concise and actionable.`, 
  prompt: `An emergency alert of type '{{{alertType}}}' has been received at '{{{location}}}'.

Please provide optimal response actions and identify the nearest available resources to assist the dispatcher in rapid decision-making.`,
});

const aiPoweredResponseSuggestionFlow = ai.defineFlow(
  {
    name: 'aiPoweredResponseSuggestionFlow',
    inputSchema: AiPoweredResponseSuggestionInputSchema,
    outputSchema: AiPoweredResponseSuggestionOutputSchema,
  },
  async (input) => {
    const { output } = await aiPoweredResponseSuggestionPrompt(input);
    if (!output) {
      throw new Error('Failed to generate response suggestions.');
    }
    return output;
  }
);

export async function aiPoweredResponseSuggestion(input: AiPoweredResponseSuggestionInput): Promise<AiPoweredResponseSuggestionOutput> {
  return aiPoweredResponseSuggestionFlow(input);
}
