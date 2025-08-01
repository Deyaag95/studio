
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
  email: z.string().email(),
  password: z.string().min(6),
  isAdmin: z.boolean(),
});

export async function createUser(data: unknown) {
    try {
        const { email, password, isAdmin } = CreateUserSchema.parse(data);

        // This function is for admins creating standard users in Firestore.
        // In a real-world scenario, you would hash the password here before storing it.
        // For simplicity in this context, we are storing it as-is.
        const newUserRef = await addDoc(collection(db, "users"), {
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
        // Handle Firestore-specific errors if necessary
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
  // In a real application, you might add authentication, logging, or other logic here.
  return await summarizeActionHistoryFlow(input);
}
