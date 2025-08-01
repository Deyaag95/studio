import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';
import { z } from 'zod';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  // When running in a Google Cloud environment, the SDK will automatically
  // detect the service account credentials.
  admin.initializeApp();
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

    const userRecord = await admin.auth().createUser({
      email,
      password,
    });

    // Create user document in Firestore
    await db.collection('users').doc(userRecord.uid).set({
      uid: userRecord.uid,
      email: userRecord.email,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });


    return NextResponse.json({
      uid: userRecord.uid,
      email: userRecord.email,
    }, { status: 201 });

  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    // Handle Firebase-specific errors
    if (error.code === 'auth/email-already-exists') {
      return NextResponse.json({ error: 'The email address is already in use by another account.' }, { status: 409 });
    }
    
    console.error('Error creating user:', error);
    return NextResponse.json({ error: error.message || 'An unknown error occurred.' }, { status: 500 });
  }
}
