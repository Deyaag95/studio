'use server';

import {
  summarizeActionHistory as summarizeActionHistoryFlow,
  type SummarizeActionHistoryInput,
  type SummarizeActionHistoryOutput,
} from '@/ai/flows/summarize-action-history';
import { db } from '@/lib/firebase-admin';
import { z } from 'zod';
import { randomBytes, scrypt as _scrypt } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(_scrypt);

const CreateUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function createUser(data: unknown) {
    try {
        const { email, password } = CreateUserSchema.parse(data);

        const usersRef = db.collection('users');
        const snapshot = await usersRef.where('email', '==', email).get();
        if (!snapshot.empty) {
            throw new Error('The email address is already in use by another account.');
        }

        const salt = randomBytes(16).toString('hex');
        const hashedPassword = (await scrypt(password, salt, 64)) as Buffer;
        const combinedHash = salt + '.' + hashedPassword.toString('hex');

        const userRef = await db.collection('users').add({
            email: email,
            password: combinedHash,
            createdAt: new Date(),
        });

        return {
            uid: userRef.id,
            email: email,
        };
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            // Re-throw Zod errors to be caught specifically if needed
            throw error;
        }
        // Throw a generic error for other issues
        throw new Error(error.message || 'An unknown error occurred.');
    }
}


const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function loginUser(data: unknown) {
  try {
    const { email, password } = LoginSchema.parse(data);

    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).limit(1).get();

    if (snapshot.empty) {
      throw new Error('Invalid credentials');
    }

    const userData = snapshot.docs[0].data();
    const [salt, storedHash] = userData.password.split('.');
    
    const hashedPassword = (await scrypt(password, salt, 64)) as Buffer;

    if (hashedPassword.toString('hex') !== storedHash) {
      throw new Error('Invalid credentials');
    }
    
    return {
      uid: snapshot.docs[0].id,
      email: userData.email,
    };

  } catch (error: any) {
     if (error instanceof z.ZodError) {
        throw error;
     }
     throw new Error(error.message || 'An unknown error occurred.');
  }
}


export async function summarizeActionHistory(
  input: SummarizeActionHistoryInput
): Promise<SummarizeActionHistoryOutput> {
  // In a real application, you might add authentication, logging, or other logic here.
  return await summarizeActionHistoryFlow(input);
}
