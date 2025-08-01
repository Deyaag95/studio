
'use server';

import {
  summarizeActionHistory as summarizeActionHistoryFlow,
  type SummarizeActionHistoryInput,
  type SummarizeActionHistoryOutput,
} from '@/ai/flows/summarize-action-history';
import { auth, db } from '@/lib/firebase';
import { z } from 'zod';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';


const CreateUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function createUser(data: unknown) {
    try {
        const { email, password } = CreateUserSchema.parse(data);

        // Use Firebase Auth to create the user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create a corresponding document in Firestore 'users' collection
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            isAdmin: false, // Default new users to not be admins
            createdAt: new Date(),
        });

        return {
            uid: user.uid,
            email: user.email,
        };
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            throw new Error('Invalid data provided.');
        }
        // Handle Firebase specific errors
        if (error.code === 'auth/email-already-in-use') {
            throw new Error('The email address is already in use by another account.');
        }
        if (error.code === 'auth/weak-password') {
            throw new Error('The password is too weak. It must be at least 6 characters long.');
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
