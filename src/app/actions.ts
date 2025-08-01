
'use server';

import {
  summarizeActionHistory as summarizeActionHistoryFlow,
  type SummarizeActionHistoryInput,
  type SummarizeActionHistoryOutput,
} from '@/ai/flows/summarize-action-history';
import { db } from '@/lib/firebase';
import { z } from 'zod';
import { collection, addDoc } from 'firebase/firestore';


const CreateUserSchema = z.object({
  username: z.string().optional(),
  email: z.string().email(),
  password: z.string().min(6),
  isAdmin: z.boolean(),
});

export async function createUser(data: unknown) {
    try {
        const { email, password, isAdmin, username } = CreateUserSchema.parse(data);

        const newUserRef = await addDoc(collection(db, "users"), {
            username: username || '',
            email: email,
            password: password, // Note: Storing plain text passwords is not secure.
            isAdmin: isAdmin,
            createdAt: new Date(),
        });

        return {
            uid: newUserRef.id,
            email: email,
        };
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            throw new Error('Invalid data provided.');
        }
        if (error.code === 'permission-denied') {
            throw new Error('You do not have permission to create users.');
        }
        console.error("Create User Error:", error);
        throw new Error(error.message || 'An unknown error occurred during user creation.');
    }
}


export async function summarizeActionHistory(
  input: SummarizeActionHistoryInput
): Promise<SummarizeActionHistoryOutput> {
  return await summarizeActionHistoryFlow(input);
}
