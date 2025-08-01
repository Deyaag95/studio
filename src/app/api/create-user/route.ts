
import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';
import { z } from 'zod';
import { randomBytes, scrypt as _scrypt } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(_scrypt);

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}


const db = admin.firestore();

const CreateUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = CreateUserSchema.parse(body);

    // Check if user already exists in Firestore
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).get();
    if (!snapshot.empty) {
      return NextResponse.json({ error: 'The email address is already in use by another account.' }, { status: 409 });
    }

    // Hash the password
    const salt = randomBytes(16).toString('hex');
    const hashedPassword = (await scrypt(password, salt, 64)) as Buffer;
    const combinedHash = salt + '.' + hashedPassword.toString('hex');

    // Create user document in Firestore
    const userRef = await db.collection('users').add({
      email: email,
      password: combinedHash,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      uid: userRef.id,
      email: email,
    }, { status: 201 });

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    
    console.error('Error creating user:', error);
    return NextResponse.json({ error: error.message || 'An unknown error occurred.' }, { status: 500 });
  }
}
