
import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';
import { z } from 'zod';
import { scrypt as _scrypt } from 'crypto';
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

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = LoginSchema.parse(body);

    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('email', '==', email).limit(1).get();

    if (snapshot.empty) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const userData = snapshot.docs[0].data();
    const [salt, storedHash] = userData.password.split('.');

    const hashedPassword = (await scrypt(password, salt, 64)) as Buffer;

    if (hashedPassword.toString('hex') !== storedHash) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // In a real app, you would issue a session token (e.g., JWT) here.
    // For this app, we will just confirm success.
    return NextResponse.json({ 
      message: 'Login successful',
      user: {
        uid: snapshot.docs[0].id,
        email: userData.email,
      } 
    });

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    
    console.error('Error logging in:', error);
    return NextResponse.json({ error: 'An unknown error occurred.' }, { status: 500 });
  }
}
