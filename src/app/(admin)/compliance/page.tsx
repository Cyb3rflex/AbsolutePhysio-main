"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function MovedCompliancePage() {
  return (
    <div className="container mx-auto py-8">
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Page Moved</AlertTitle>
        <AlertDescription>
          This page has been moved to a new location within the admin panel.
          <Button asChild variant="link" className="p-0 pl-1 h-auto">
            <Link href="/admin/compliance">
                Click here to go to the new Compliance Hub.
            </Link>
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  );
}
