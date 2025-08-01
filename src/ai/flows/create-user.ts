
'use server';

/**
 * @fileOverview A flow for creating a new Firebase Authentication user.
 *
 * - createUser - A function that handles the user creation process.
 * - CreateUserInput - The input type for the createUser function.
 * - CreateUserOutput - The return type for the createUser function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import * as admin from 'firebase-admin';

const CreateUserInputSchema = z.object({
  email: z.string().email(),
  password_raw: z.string().min(6),
});
export type CreateUserInput = z.infer<typeof CreateUserInputSchema>;

const CreateUserOutputSchema = z.object({
  success: z.boolean(),
  uid: z.string().optional(),
  email: z.string().email().optional(),
  error: z.string().optional(),
});
export type CreateUserOutput = z.infer<typeof CreateUserOutputSchema>;

export async function createUser(input: CreateUserInput): Promise<CreateUserOutput> {
  return createUserFlow(input);
}

const createUserFlow = ai.defineFlow(
  {
    name: 'createUserFlow',
    inputSchema: CreateUserInputSchema,
    outputSchema: CreateUserOutputSchema,
  },
  async (input) => {
    // Initialize Firebase Admin SDK if not already initialized
    if (!admin.apps.length) {
      // When running in a Google Cloud environment, the SDK will automatically
      // detect the service account credentials.
      admin.initializeApp();
    }
    
    try {
      const userRecord = await admin.auth().createUser({
        email: input.email,
        password: input.password_raw,
      });

      return {
        success: true,
        uid: userRecord.uid,
        email: userRecord.email,
      };
    } catch (error: any) {
      console.error('Error creating user:', error);
      return {
        success: false,
        error: error.message || 'An unknown error occurred.',
      };
    }
  }
);
