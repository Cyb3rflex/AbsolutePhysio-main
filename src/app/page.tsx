
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getUserProfile } from '@/services/userService';

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    const routeUser = async () => {
      if (!isLoading) {
        if (user) {
          const profile = await getUserProfile(user.uid);
          // Check if it's the specific admin user email
          if (user.email === 'AdminMagnan@example.com') {
            router.replace('/admin/dashboard');
          } else if (profile) {
            // If a profile exists for a non-admin user, they are an existing user
            router.replace('/dashboard');
          } else {
            // If no profile exists, they are a new user who needs to complete registration
            router.replace('/signup');
          }
        } else {
          // No user is logged in
          router.replace('/login');
        }
      }
    };

    routeUser();
  }, [user, isLoading, router]);

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="ml-4 text-lg text-foreground">Loading AbsolutePhysio...</p>
    </div>
  );
}
