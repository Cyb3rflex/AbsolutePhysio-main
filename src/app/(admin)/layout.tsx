
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/icons/Logo';
import { Button } from '@/components/ui/button';
import { Home, Users, MessageSquare, LogOut, ShieldCheck, FolderKanban, TestTube2, ClipboardCheck, ShieldAlert } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const adminNavLinks = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: Home },
  { href: '/admin/user-management', label: 'User Management', icon: Users },
  { href: '/admin/feedback', label: 'User Feedback', icon: MessageSquare },
  { href: '/admin/audit-log', label: 'Audit Log', icon: ShieldCheck },
  { href: '/admin/compliance', label: 'Compliance', icon: FolderKanban },
  { href: '/admin/pilot-projects', label: 'Pilot Projects', icon: TestTube2 },
  { href: '/admin/samd-certification', label: 'SaMD Certification', icon: ClipboardCheck },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      {/* Simplified Admin Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r bg-card sm:flex">
        <div className="flex h-16 items-center border-b px-6">
          <Link href="/admin/dashboard" className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="h-6 w-6 text-primary" />
            <span className="font-headline text-lg">Admin Panel</span>
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {adminNavLinks.map((link) => (
            <Button
              key={link.href}
              asChild
              variant={pathname === link.href ? 'default' : 'ghost'}
              className="w-full justify-start"
            >
              <Link href={link.href}>
                <link.icon className="mr-3 h-5 w-5" />
                {link.label}
              </Link>
            </Button>
          ))}
        </nav>
        <Separator />
        <div className="p-4">
             <Button
              asChild
              variant={'ghost'}
              className="w-full justify-start text-muted-foreground hover:text-primary"
            >
              <Link href="/dashboard">
                <LogOut className="mr-3 h-5 w-5 rotate-180" />
                Exit Admin
              </Link>
            </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col sm:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-background/80 px-6 backdrop-blur-sm sm:justify-end">
           <Link href="/admin/dashboard" className="flex items-center gap-2 font-semibold sm:hidden">
            <ShieldAlert className="h-5 w-5 text-primary" />
            <span className="font-headline">Admin</span>
          </Link>
          {/* Could add a mobile menu trigger for admin nav here */}
          <p className="text-sm text-muted-foreground hidden sm:block">
            AbsolutePhysio Admin Controls
          </p>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-background overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
