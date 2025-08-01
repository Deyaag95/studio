'use server';

import {
  summarizeActionHistory as summarizeActionHistoryFlow,
  type SummarizeActionHistoryInput,
  type SummarizeActionHistoryOutput,
} from '@/ai/flows/summarize-action-history';
import {
  createUser as createNewUserFlow,
  type CreateUserInput,
  type CreateUserOutput,
} from '@/ai/flows/create-user';

export async function summarizeActionHistory(
  input: SummarizeActionHistoryInput
): Promise<SummarizeActionHistoryOutput> {
  // In a real application, you might add authentication, logging, or other logic here.
  return await summarizeActionHistoryFlow(input);
}

export async function createNewUser(
  input: CreateUserInput
): Promise<CreateUserOutput> {
  return await createNewUserFlow(input);
}
