import React from 'react';
import { Logo } from '@/components/icons/Logo';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-8 left-8">
        <Logo size={40}/>
      </div>
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
