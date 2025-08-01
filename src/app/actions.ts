'use server';

import {
  summarizeActionHistory as summarizeActionHistoryFlow,
  type SummarizeActionHistoryInput,
  type SummarizeActionHistoryOutput,
} from '@/ai/flows/summarize-action-history';

export async function summarizeActionHistory(
  input: SummarizeActionHistoryInput
): Promise<SummarizeActionHistoryOutput> {
  // In a real application, you might add authentication, logging, or other logic here.
  return await summarizeActionHistoryFlow(input);
}
