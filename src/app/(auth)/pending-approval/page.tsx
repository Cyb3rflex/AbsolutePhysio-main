
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { MailCheck, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";


export default function PendingApprovalPage() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleGoHomeAndLogout = async () => {
    await signOut();
    router.push('/login'); // Explicitly redirect to login after signing out
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center items-center">
          <MailCheck className="h-16 w-16 text-primary mb-4" />
          <CardTitle className="text-3xl font-headline">Request Received!</CardTitle>
          <CardDescription>Your account is awaiting admin approval.</CardDescription>
        </CardHeader>
        <CardContent className="text-center text-sm text-muted-foreground">
          <p>
            Thank you for signing up, <span className="font-semibold text-foreground">{user?.displayName || user?.email}</span>.
          </p>
          <p className="mt-2">
            For security and to ensure the quality of our service, an administrator needs to review and approve your account. You will receive an email notification once your account has been approved.
          </p>
        </CardContent>
        <CardFooter className="flex-col gap-4">
            <p className="text-xs text-muted-foreground">
                If you have any questions, please contact support.
            </p>
            <Button onClick={handleGoHomeAndLogout} variant="outline" className="w-full">
              <LogOut className="mr-2 h-4 w-4" />
              Back to Home (Sign Out)
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
