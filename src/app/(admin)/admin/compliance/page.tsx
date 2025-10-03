"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldAlert, BrainCircuit, FileLock2, Telescope, FolderKanban, UploadCloud, Info } from "lucide-react";

const complianceAreas = [
  {
    title: "Risk Management (ISO 14971)",
    description: "Files and documentation related to risk analysis, evaluation, and control for medical devices.",
    icon: ShieldAlert,
    storagePath: "gs://<your-bucket>/compliance/risk-management/",
  },
  {
    title: "AI Validation Protocols",
    description: "Protocols and reports for AI model validation, performance testing, and bias assessment.",
    icon: BrainCircuit,
    storagePath: "gs://<your-bucket>/compliance/ai-validation/",
  },
  {
    title: "Data Protection Impact Assessments (DPIA)",
    description: "Assessments to identify and mitigate data protection risks, ensuring GDPR and local data privacy compliance.",
    icon: FileLock2,
    storagePath: "gs://<your-bucket>/compliance/dpia/",
  },
  {
    title: "Post-Market Surveillance (PMS)",
    description: "Plans and reports for monitoring the safety and performance of the device after market release.",
    icon: Telescope,
    storagePath: "gs://<your-bucket>/compliance/pms-plans/",
  },
];

export default function CompliancePage() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <FolderKanban className="text-primary" /> Compliance Document Hub
          </CardTitle>
          <CardDescription>
            A centralized location for managing critical compliance documentation. Access is restricted.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {complianceAreas.map((area) => (
              <Card key={area.title} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-start gap-3">
                    <area.icon className="h-8 w-8 text-primary flex-shrink-0 mt-1" />
                    <span className="flex-1">{area.title}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{area.description}</p>
                  <p className="text-xs text-muted-foreground font-mono bg-muted p-2 rounded-md break-all">{area.storagePath}</p>
                </CardContent>
                <CardFooter>
                  <Button variant="secondary" className="w-full" disabled>
                    <UploadCloud className="mr-2 h-4 w-4" /> Manage Documents
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
      
      <Alert variant="default" className="bg-accent/10 border-accent">
        <Info className="h-5 w-5 text-accent" />
        <AlertTitle className="font-semibold text-accent-foreground">Important: Secure Your Data</AlertTitle>
        <AlertDescription className="text-accent-foreground/80">
          Remember to configure Firestore and Cloud Storage Security Rules in your Firebase project to restrict access to these collections and folders. Only users with 'Admin' or 'Audit' roles should have read/write permissions. This cannot be configured from the application code.
        </AlertDescription>
      </Alert>
    </div>
  );
}
