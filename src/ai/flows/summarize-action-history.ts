'use server';

/**
 * @fileOverview Summarizes the action history for a specific piece of equipment.
 *
 * - summarizeActionHistory - A function that summarizes the action history.
 * - SummarizeActionHistoryInput - The input type for the summarizeActionHistory function.
 * - SummarizeActionHistoryOutput - The return type for the summarizeActionHistory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeActionHistoryInputSchema = z.object({
  equipmentId: z.string().describe('The ID of the equipment to summarize action history for.'),
  actionHistory: z.string().describe('The action history for the equipment.'),
});

export type SummarizeActionHistoryInput = z.infer<typeof SummarizeActionHistoryInputSchema>;

const SummarizeActionHistoryOutputSchema = z.object({
  summary: z.string().describe('A summary of the action history for the equipment.'),
});

export type SummarizeActionHistoryOutput = z.infer<typeof SummarizeActionHistoryOutputSchema>;

export async function summarizeActionHistory(input: SummarizeActionHistoryInput): Promise<SummarizeActionHistoryOutput> {
  return summarizeActionHistoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeActionHistoryPrompt',
  input: {schema: SummarizeActionHistoryInputSchema},
  output: {schema: SummarizeActionHistoryOutputSchema},
  prompt: `You are a maintenance manager who specializes in identifying recurring issues and potential systemic problems.

  Summarize the following action history for the equipment with ID {{{equipmentId}}}.:

  Action History:
  {{actionHistory}}

  Provide a concise summary that highlights any recurring issues, potential systemic problems, or parts needing repeated repairs.
  `,
});

const summarizeActionHistoryFlow = ai.defineFlow(
  {
    name: 'summarizeActionHistoryFlow',
    inputSchema: SummarizeActionHistoryInputSchema,
    outputSchema: SummarizeActionHistoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
