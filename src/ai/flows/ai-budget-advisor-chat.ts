'use server';
/**
 * @fileOverview An AI chatbot that acts as a budget advisor.
 *
 * - aiBudgetAdvisorChat - A function that handles the AI budget advisor chat process.
 * - AiBudgetAdvisorChatInput - The input type for the aiBudgetAdvisorChat function.
 * - AiBudgetAdvisorChatOutput - The return type for the aiBudgetAdvisorChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiBudgetAdvisorChatInputSchema = z.object({
  userMessage: z.string().describe('The user\'s message or query to the budget advisor.'),
  financialContext: z.string().optional().describe('An optional summary of the user\'s financial data (e.g., budget, transactions, income, expenses) relevant to the current conversation.'),
});
export type AiBudgetAdvisorChatInput = z.infer<typeof AiBudgetAdvisorChatInputSchema>;

const AiBudgetAdvisorChatOutputSchema = z.object({
  advisorResponse: z.string().describe('The AI budget advisor\'s personalized insights, saving opportunities, or proactive advice.'),
});
export type AiBudgetAdvisorChatOutput = z.infer<typeof AiBudgetAdvisorChatOutputSchema>;

export async function aiBudgetAdvisorChat(input: AiBudgetAdvisorChatInput): Promise<AiBudgetAdvisorChatOutput> {
  return aiBudgetAdvisorChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiBudgetAdvisorChatPrompt',
  input: {schema: AiBudgetAdvisorChatInputSchema},
  output: {schema: AiBudgetAdvisorChatOutputSchema},
  prompt: `You are FinaChat AI, an expert financial advisor specializing in personal budgeting. Your goal is to help users better organize their finances by providing personalized insights into their spending patterns, identifying potential areas for saving, and offering proactive advice to help them stay within their budget goals.\n\nThe user has provided the following message:\n{{{userMessage}}}\n\n{{#if financialContext}}\nHere is some additional financial context for the user:\n{{{financialContext}}}\n{{/if}}\n\nBased on the user's message and any provided financial context, analyze their situation and respond with helpful, actionable, and empathetic advice. If the financial context is missing but would be beneficial for your advice, ask the user to provide it (e.g., "Could you tell me more about my monthly income and expenses?").\n\nEnsure your response is concise, clear, and directly addresses the user's financial queries or concerns. Focus on helping them understand their finances better and offering concrete steps they can take to improve their budget.`,
});

const aiBudgetAdvisorChatFlow = ai.defineFlow(
  {
    name: 'aiBudgetAdvisorChatFlow',
    inputSchema: AiBudgetAdvisorChatInputSchema,
    outputSchema: AiBudgetAdvisorChatOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI did not return a response.');
    }
    return output;
  }
);
