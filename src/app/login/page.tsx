"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { ScanLine } from 'lucide-react';
import LoginForm from './login-form';

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <ScanLine className="h-12 w-12 text-primary" />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground font-headline">
            Web Scraper 4.0
          </h1>
          <p className="mt-2 text-muted-foreground">
            Sign in or create an account to get started.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
