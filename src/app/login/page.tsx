
"use client";

import * as React from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Wrench } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { auth, db } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';


const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      // 1. First, try to sign in with Firebase Auth (for admins)
      const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;
      
      // If successful, they are an admin.
      sessionStorage.setItem('user', JSON.stringify({ uid: user.uid, email: user.email, isAdmin: true }));
      router.push('/');

    } catch (error: any) {
        // If Firebase Auth fails, it could be a standard user, so we check Firestore.
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
            try {
                const usersRef = collection(db, 'users');
                const q = query(usersRef, where("email", "==", data.email));
                const querySnapshot = await getDocs(q);

                if (querySnapshot.empty) {
                    throw new Error("No account found with this email address.");
                }

                const userDoc = querySnapshot.docs[0];
                const userData = userDoc.data();
                
                // NOTE: This is an insecure password check for demonstration.
                // A real app must use a secure hashing comparison (e.g., with bcrypt).
                if (userData.password !== data.password) {
                    throw new Error("Incorrect password. Please try again.");
                }

                // If Firestore "login" is successful, set isAdmin to false.
                sessionStorage.setItem('user', JSON.stringify({ uid: userDoc.id, email: userData.email, isAdmin: false }));
                router.push('/');

            } catch (firestoreError: any) {
                 toast({
                    variant: 'destructive',
                    title: 'Login Failed',
                    description: firestoreError.message || 'An unknown error occurred.',
                });
            }
        } else {
            // Handle other Firebase Auth errors
            console.error("Firebase Auth Error:", error);
            toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'An unexpected error occurred during sign-in.',
            });
        }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Wrench className="w-8 h-8 text-primary" />
            <CardTitle className="text-2xl">ActionLog</CardTitle>
          </div>
          <CardDescription>Enter your credentials to access the dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="user@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
