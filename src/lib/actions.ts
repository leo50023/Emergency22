"use server";

import {
  aiPoweredResponseSuggestion,
  type AiPoweredResponseSuggestionInput,
  type AiPoweredResponseSuggestionOutput,
} from "@/ai/flows/ai-powered-response-suggestion-flow";

export async function getAiSuggestions(
  input: AiPoweredResponseSuggestionInput
): Promise<AiPoweredResponseSuggestionOutput | null> {
  try {
    const suggestions = await aiPoweredResponseSuggestion(input);
    return suggestions;
  } catch (error) {
    console.error("Error getting AI suggestions:", error);
    // In a real app, you might want to return a more structured error
    return null;
  }
}
