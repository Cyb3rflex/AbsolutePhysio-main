
"use client"; // Required for hooks like usePathname, useSidebar

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/icons/Logo';
import { AppHeader } from '@/components/AppHeader';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { UserCircle, LogOut, Settings, LayoutDashboard, ClipboardList, Dumbbell, LineChart, Award, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth'; // Use the new auth hook

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/my-plan', label: 'My Plan', icon: ClipboardList },
  { href: '/exercises', label: 'Exercises', icon: Dumbbell },
  { href: '/progress', label: 'Progress', icon: LineChart },
  { href: '/milestones', label: 'Milestones', icon: Award },
];

const adminNavItems = [
  { href: '/admin/dashboard', label: 'Admin Panel', icon: ShieldAlert },
];


export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth(); // Use the new auth hook
  const { open } = useSidebar(); // Get sidebar state

  // This is the authentication guard.
  // It checks if the user is logged out and redirects to the login page.
  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  // For this prototype, we will do a direct email check for the admin user.
  // This is the most reliable way for the prototype to identify the admin.
  const isAdmin = user?.email === 'AdminMagnan@example.com';

  // Render a loading state or nothing while auth is being checked
  if (isLoading || !user) {
    return null; // Or a loading spinner component
  }

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      <Sidebar side="left" variant="sidebar" collapsible="icon">
        <SidebarHeader className="border-b">
           <Link href="/dashboard" className="flex items-center gap-2" prefetch={false}>
            <Logo size={open ? 32 : 24} className={open ? "" : "justify-center w-full"}/>
          </Link>
        </SidebarHeader>
        <ScrollArea className="flex-1">
          <SidebarContent>
            <SidebarMenu className="py-4">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                    tooltip={open ? undefined : item.label}
                  >
                    <Link href={item.href}>
                      <item.icon className="h-5 w-5" />
                      {open && <span>{item.label}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              {isAdmin && (
                <>
                  <Separator className="my-2" />
                  {adminNavItems.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        asChild
                        isActive={pathname.startsWith(item.href)}
                        tooltip={open ? undefined : item.label}
                        className="text-primary hover:bg-primary/10 hover:text-primary"
                      >
                        <Link href={item.href}>
                          <item.icon className="h-5 w-5" />
                          {open && <span>{item.label}</span>}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </>
              )}
            </SidebarMenu>
          </SidebarContent>
        </ScrollArea>
        <SidebarFooter className="mt-auto border-t p-2">
          {open ? (
            <>
              <Button variant="ghost" className="w-full justify-start gap-2" asChild>
                <Link href="/profile">
                  <UserCircle className="h-5 w-5" />
                  Profile
                </Link>
              </Button>
              <Button variant="ghost" className="w-full justify-start gap-2">
                <Settings className="h-5 w-5" />
                Settings
              </Button>
              <Separator className="my-1" />
              <Button variant="ghost" className="w-full justify-start gap-2 text-red-500 hover:text-red-600 hover:bg-red-100" onClick={signOut}>
                <LogOut className="h-5 w-5" />
                Log Out
              </Button>
            </>
          ) : (
            <>
             <SidebarMenuButton asChild tooltip="Profile">
                <Link href="/profile"><UserCircle className="h-5 w-5" /></Link>
              </SidebarMenuButton>
              <SidebarMenuButton asChild tooltip="Settings">
                <Link href="#"><Settings className="h-5 w-5" /></Link>
              </SidebarMenuButton>
              <SidebarMenuButton onClick={signOut} tooltip="Log Out">
                <LogOut className="h-5 w-5 text-red-500" />
              </SidebarMenuButton>
            </>
          )}
        </SidebarFooter>
      </Sidebar>
      <div className="flex flex-1 flex-col">
        <AppHeader />
        <SidebarInset>
          <main className="flex-1 p-4 sm:p-6 lg:p-8 bg-background overflow-auto">
            {children}
          </main>
        </SidebarInset>
      </div>
    </div>
  );
}
