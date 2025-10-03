
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dumbbell, Target, CheckCircle2, Activity, PlayCircle, BarChart3, Users, Film, Edit, Brain, ListChecks, FileText, Loader2, ShieldCheck, CalendarDays, RefreshCw, UploadCloud } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { generateMilestoneAssessment } from "@/ai/flows/generate-milestone-assessment-flow";
import type { GenerateMilestoneAssessmentOutput, GenerateMilestoneAssessmentInput } from "@/ai/flows/generate-milestone-assessment-flow";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { recordAuditEvent } from "@/actions/auditActions";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth"; // Import the new auth hook
import { Input } from "@/components/ui/input";

// Mock data - replace with actual data fetching
const currentPlan = {
  name: "Knee Rehab - Phase 1",
  exercises: [
    { id: "ex1", name: "Quad Sets", sets: 3, reps: 10, completed: true },
    { id: "ex2", name: "Heel Slides", sets: 3, reps: 15, completed: false },
    { id: "ex3", name: "Straight Leg Raises", sets: 2, reps: 12, completed: false },
  ],
  progress: 33, // Percentage
};

const recentActivity = [
  { type: "exercise", name: "Quad Sets", time: "2 hours ago", status: "completed" },
  { type: "milestone", name: "Walk 5 mins pain-free", time: "1 day ago", status: "achieved" },
  { type: "plan_update", name: "New plan assigned", time: "2 days ago" },
];

const upcomingMilestones = [
  { name: "Full Knee Extension", targetDate: "Next week" },
  { name: "Stairs without support", targetDate: "In 2 weeks" },
];

const MOCK_USER_DATA_FOR_ASSESSMENT = {
  // id: "user_alex_j", // Will be replaced by auth user's ID
  // displayName: "Alex Johnson", // Will be replaced
  // email: "alex.j@example.com", // Will be replaced
  currentInjury: "Right knee sprain",
  medicalDocumentName: "mri_scan_knee.pdf",
  medicalDocumentDate: "2024-06-15", // YYYY-MM-DD, example date
  medicalDocumentDataUri: undefined, 
  functionalDescription: "Pain when squatting, difficulty with stairs.",
  currentRecoveryStage: null as string | null, // Will be set by initial or re-assessment
};


export default function DashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth(); // Use auth hook

  const [userProfileForAssessment, setUserProfileForAssessment] = useState(MOCK_USER_DATA_FOR_ASSESSMENT);
  
  // Initial Assessment State
  const [isLoadingAssessment, setIsLoadingAssessment] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<GenerateMilestoneAssessmentOutput | null>(null);
  const [needsInitialAssessment, setNeedsInitialAssessment] = useState(true); 

  // Re-assessment State
  const [isReAssessmentMode, setIsReAssessmentMode] = useState(false);
  const [reAssessmentFunctionalDescription, setReAssessmentFunctionalDescription] = useState(userProfileForAssessment.functionalDescription);
  const [reAssessmentDocument, setReAssessmentDocument] = useState<{name: string, dataUri: string, date: string} | null>(null);
  const [reAssessmentResult, setReAssessmentResult] = useState<GenerateMilestoneAssessmentOutput | null>(null);
  const [isLoadingReAssessment, setIsLoadingReAssessment] = useState(false);


  const handleLogSymptoms = () => {
    router.push('/log-symptoms');
  };

  const handleFunctionalDescriptionChange = (newDescription: string, forReassessment: boolean = false) => {
    if (forReassessment) {
      setReAssessmentFunctionalDescription(newDescription);
      if (reAssessmentResult) {
        setReAssessmentResult(null); // Clear old re-assessment if description changes
        toast({ title: "Description Updated", description: "Your functional description for re-assessment changed. Please re-generate."});
      }
    } else {
      setUserProfileForAssessment(prev => ({ ...prev, functionalDescription: newDescription }));
      if (assessmentResult) {
        setAssessmentResult(null); // Clear old initial assessment if description changes
        toast({ title: "Information Updated", description: "Your functional description has changed. Please re-generate the assessment."});
      }
    }
  };

  const handleGetInitialAssessment = async () => {
    if (!user) {
        toast({ title: "Authentication Error", description: "You must be logged in to perform this action.", variant: "destructive" });
        return;
    }
    setIsLoadingAssessment(true);
    setAssessmentResult(null);
    try {
      const input: GenerateMilestoneAssessmentInput = {
        currentInjury: userProfileForAssessment.currentInjury,
        medicalDocumentName: userProfileForAssessment.medicalDocumentName,
        medicalDocumentDate: userProfileForAssessment.medicalDocumentDate,
        medicalDocumentDataUri: userProfileForAssessment.medicalDocumentDataUri,
        functionalDescription: userProfileForAssessment.functionalDescription,
      };
      const result = await generateMilestoneAssessment(input);
      setAssessmentResult(result);
      
      await recordAuditEvent({
        userId: user.uid,
        userEmail: user.email || undefined,
        actionType: 'AI_ASSESSMENT_GENERATED',
        details: { 
          assessmentType: 'initial',
          input,
          output: {
            assessmentName: result.assessmentName,
            suggestedPhase: result.suggestedStartingPhase
          }
        },
      });

      toast({ title: "Initial Assessment Generated", description: "Review your suggested starting point below." });
    } catch (error) {
      console.error("Failed to generate initial assessment:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      if (errorMessage.includes("503") || errorMessage.toLowerCase().includes("overloaded")) {
          toast({
              title: "AI Service Busy",
              description: "The AI model is currently overloaded. Please try again in a few moments.",
              variant: "destructive",
              duration: 6000,
          });
      } else {
          toast({ title: "Assessment Error", description: "Could not generate assessment. Please try again later.", variant: "destructive" });
      }
    }
    setIsLoadingAssessment(false);
  };

  const handleAcceptAssessment = async () => {
    if (assessmentResult && user) {
      const previousStage = userProfileForAssessment.currentRecoveryStage;
      const newStage = assessmentResult.suggestedStartingPhase;

      setUserProfileForAssessment(prev => ({ ...prev, currentRecoveryStage: newStage }));
      setNeedsInitialAssessment(false); 
      setAssessmentResult(null);
      setReAssessmentFunctionalDescription(userProfileForAssessment.functionalDescription); // Sync for future re-assessment
      
      await recordAuditEvent({
        userId: user.uid,
        userEmail: user.email || undefined,
        actionType: 'USER_PHASE_UPDATED',
        details: { 
          updateType: 'initial_assessment_acceptance',
          previousPhase: previousStage || 'None',
          newPhase: newStage,
        },
      });

      toast({
        title: "Recovery Phase Set!",
        description: `You've been set to ${newStage}. Your initial plan can now be generated.`,
        className: "bg-primary text-primary-foreground",
      });
    }
  };

  const handleReassessmentFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        if (loadEvent.target && typeof loadEvent.target.result === 'string') {
          setReAssessmentDocument({
            name: file.name,
            dataUri: loadEvent.target.result,
            date: new Date().toISOString().split('T')[0] // Set today's date for new doc
          });
          toast({ title: "Document Ready", description: `${file.name} is ready for re-assessment.`});
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetReAssessment = async () => {
    if (!user) {
        toast({ title: "Authentication Error", description: "You must be logged in to perform this action.", variant: "destructive" });
        return;
    }
    setIsLoadingReAssessment(true);
    setReAssessmentResult(null);
    try {
      const input: GenerateMilestoneAssessmentInput = {
        currentInjury: userProfileForAssessment.currentInjury,
        // For re-assessment, prioritize newly uploaded document
        medicalDocumentName: reAssessmentDocument?.name || userProfileForAssessment.medicalDocumentName, 
        medicalDocumentDate: reAssessmentDocument?.date || userProfileForAssessment.medicalDocumentDate,
        medicalDocumentDataUri: reAssessmentDocument?.dataUri || userProfileForAssessment.medicalDocumentDataUri,
        functionalDescription: reAssessmentFunctionalDescription,
      };
      const result = await generateMilestoneAssessment(input);
      setReAssessmentResult(result);

      await recordAuditEvent({
        userId: user.uid,
        userEmail: user.email || undefined,
        actionType: 'AI_ASSESSMENT_GENERATED',
        details: { 
          assessmentType: 're-assessment',
          input: {
            ...input,
            // Avoid logging the large data URI in the audit log
            medicalDocumentDataUri: input.medicalDocumentDataUri ? 'provided' : 'not-provided'
          },
          output: {
            assessmentName: result.assessmentName,
            suggestedPhase: result.suggestedStartingPhase
          }
        },
      });

      toast({ title: "Re-assessment Generated", description: "Review the AI's new phase suggestion." });
    } catch (error) {
      console.error("Failed to generate re-assessment:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      if (errorMessage.includes("503") || errorMessage.toLowerCase().includes("overloaded")) {
          toast({
              title: "AI Service Busy",
              description: "The AI model is currently overloaded. Please try again in a few moments.",
              variant: "destructive",
              duration: 6000,
          });
      } else {
          toast({ title: "Re-assessment Error", description: "Could not generate re-assessment. Please try again.", variant: "destructive" });
      }
    }
    setIsLoadingReAssessment(false);
  };

  const handleAcceptReAssessment = async () => {
    if (reAssessmentResult && user) {
      const previousStage = userProfileForAssessment.currentRecoveryStage;
      const newStage = reAssessmentResult.suggestedStartingPhase;

      // Update profile with new info from re-assessment
      setUserProfileForAssessment(prev => ({ 
        ...prev, 
        currentRecoveryStage: newStage, 
        functionalDescription: reAssessmentFunctionalDescription,
        // If a new doc was uploaded, update profile to reflect it as the latest
        medicalDocumentName: reAssessmentDocument?.name || prev.medicalDocumentName,
        medicalDocumentDataUri: reAssessmentDocument?.dataUri || prev.medicalDocumentDataUri,
        medicalDocumentDate: reAssessmentDocument?.date || prev.medicalDocumentDate,
      }));
      
      setIsReAssessmentMode(false);
      setReAssessmentResult(null);
      setReAssessmentDocument(null); // Clear the uploaded file state

      await recordAuditEvent({
        userId: user.uid,
        userEmail: user.email || undefined,
        actionType: 'USER_PHASE_UPDATED',
        details: { 
          updateType: 're_assessment_acceptance',
          previousPhase: previousStage || 'None',
          newPhase: newStage,
        },
      });

      toast({
        title: "Recovery Phase Updated!",
        description: `Your phase is now ${newStage}. Consider generating an updated exercise plan.`,
        className: "bg-primary text-primary-foreground",
        duration: 7000,
      });
    }
  };

  const getStageDisplayName = (stageKey: string | null | undefined): string => {
    if (!stageKey) return "Not Set";
    return stageKey.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getFirstName = (displayName: string | null | undefined): string => {
    if (!displayName) return "User";
    return displayName.split(" ")[0];
  };

  if (isAuthLoading) {
    return (
        <div className="container mx-auto py-8">
            <div className="mb-8">
                <Skeleton className="h-9 w-1/2 mb-2" />
                <Skeleton className="h-5 w-1/3" />
            </div>
             <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-64 lg:col-span-2" />
                <Skeleton className="h-64" />
                <Skeleton className="h-64" />
                <Skeleton className="h-64 lg:col-span-2" />
            </div>
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline text-foreground">Welcome back, {getFirstName(user?.displayName)}!</h1>
        <p className="text-muted-foreground">
          {userProfileForAssessment.currentRecoveryStage 
            ? `Current Stage: ${getStageDisplayName(userProfileForAssessment.currentRecoveryStage)}` 
            : "Let's get you started on your physiotherapy journey."}
        </p>
      </div>

      {/* Initial Assessment Section */}
      {needsInitialAssessment && !assessmentResult && !isReAssessmentMode && (
        <Card className="mb-8 shadow-xl border-primary bg-primary/10">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary flex items-center gap-2">
              <Brain className="h-7 w-7" /> Your Journey Starts Here: Initial Assessment
            </CardTitle>
            <CardDescription className="text-primary/80">
              To tailor your recovery plan, let our AI analyze your provided information and suggest an initial assessment.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Based on:</p>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 pl-4 mb-2">
                <li>Current Injury: <span className="font-medium text-foreground">{userProfileForAssessment.currentInjury}</span></li>
                {userProfileForAssessment.medicalDocumentName && (
                  <li>Medical Document: <span className="font-medium text-foreground">{userProfileForAssessment.medicalDocumentName}</span>
                  {userProfileForAssessment.medicalDocumentDate && (
                    <span className="text-xs ml-1"> (Dated: {format(new Date(userProfileForAssessment.medicalDocumentDate), "MMM dd, yyyy")})</span>
                  )}
                  {userProfileForAssessment.medicalDocumentDataUri && (
                    <span className="text-xs ml-1 text-green-600">(Document content available for AI)</span>
                  )}
                  </li>
                )}
              </ul>
            </div>
            <div>
              <Label htmlFor="functionalDescriptionInput" className="font-medium text-foreground">
                Your Current Functional Abilities & Limitations:
              </Label>
              <Textarea
                id="functionalDescriptionInput"
                value={userProfileForAssessment.functionalDescription || ""}
                onChange={(e) => handleFunctionalDescriptionChange(e.target.value)}
                placeholder="e.g., Pain when squatting, difficulty with stairs, can walk for 10 mins before pain starts..."
                rows={3}
                className="mt-1 bg-background/70"
              />
               <p className="text-xs text-muted-foreground mt-1">Describe what you can and cannot do due to your injury. This helps the AI create a better assessment.</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleGetInitialAssessment} disabled={isLoadingAssessment || !userProfileForAssessment.functionalDescription?.trim()} size="lg">
              {isLoadingAssessment ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <ShieldCheck className="mr-2 h-5 w-5" />
              )}
              {isLoadingAssessment ? "Analyzing..." : "Get My Initial Assessment"}
            </Button>
          </CardFooter>
        </Card>
      )}

      {isLoadingAssessment && !assessmentResult && (
        <Card className="mb-8 shadow-xl border-accent bg-accent/10">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-accent-foreground flex items-center gap-2">
              <Loader2 className="h-7 w-7 animate-spin" /> Generating Your Assessment...
            </CardTitle>
            <CardDescription className="text-accent-foreground/80">
              Our AI is analyzing your information. This might take a few moments.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 animate-pulse">
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-20 w-full" />
            </div>
            <Separator className="my-4 bg-accent/30" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-16 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            <Separator className="my-4 bg-accent/30" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-8 w-1/2" />
            </div>
             <div className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-12 w-full" />
            </div>
          </CardContent>
        </Card>
      )}

      {assessmentResult && needsInitialAssessment && !isReAssessmentMode && (
        <Card className="mb-8 shadow-xl border-accent bg-accent/10">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-accent-foreground flex items-center gap-2">
              <ListChecks className="h-7 w-7" /> AI-Suggested Initial Assessment
            </CardTitle>
            <CardDescription className="text-accent-foreground/80">
              Perform this simple test to help us confirm your starting point. You can update your functional description above and re-assess if needed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="functionalDescriptionResultInput" className="font-medium text-foreground">
                Current Functional Abilities Used for this Assessment:
              </Label>
              <Textarea
                id="functionalDescriptionResultInput"
                value={userProfileForAssessment.functionalDescription || ""}
                onChange={(e) => handleFunctionalDescriptionChange(e.target.value)}
                placeholder="e.g., Pain when squatting, difficulty with stairs..."
                rows={3}
                className="mt-1 bg-background/70"
              />
              <p className="text-xs text-muted-foreground mt-1">If this has changed, update it and click "Get My Initial Assessment" again (it will appear above).</p>
            </div>
             {userProfileForAssessment.medicalDocumentName && (
                <div className="text-sm">
                    <span className="font-medium text-accent-foreground">Medical Document Considered:</span> {userProfileForAssessment.medicalDocumentName}
                    {userProfileForAssessment.medicalDocumentDate && (
                        <span className="text-xs ml-1 text-muted-foreground">(Dated: {format(new Date(userProfileForAssessment.medicalDocumentDate), "MMM dd, yyyy")})</span>
                    )}
                     {userProfileForAssessment.medicalDocumentDataUri && (
                        <span className="text-xs ml-1 text-green-700">(Document content analyzed by AI)</span>
                    )}
                </div>
            )}
            <Separator className="my-4 bg-accent/30" />
            <div>
              <h3 className="text-lg font-semibold text-accent-foreground mb-1">Assessment Name:</h3>
              <p className="font-medium text-foreground">{assessmentResult.assessmentName}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-accent-foreground mb-1">Instructions:</h3>
              <p className="text-sm whitespace-pre-line bg-background p-3 rounded-md shadow-sm text-foreground">{assessmentResult.assessmentInstructions}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-accent-foreground mb-1">This Will Help Evaluate:</h3>
              <ul className="list-disc list-inside space-y-1 pl-4">
                {assessmentResult.relevantMilestonesToEvaluate.map((milestone, index) => (
                  <li key={index} className="text-sm text-foreground">{milestone}</li>
                ))}
              </ul>
            </div>
            <Separator className="my-4 bg-accent/30" />
            <div>
              <h3 className="text-lg font-semibold text-accent-foreground mb-1">Suggested Starting Phase:</h3>
              <p className="text-xl font-bold text-foreground capitalize">{getStageDisplayName(assessmentResult.suggestedStartingPhase)}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-accent-foreground mb-1">AI Justification:</h3>
              <p className="text-xs italic text-muted-foreground bg-background p-3 rounded-md shadow-sm">{assessmentResult.justification}</p>
            </div>
             <Alert variant="default" className="mt-6 bg-background">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <AlertTitle className="font-semibold text-primary">Perform Safely</AlertTitle>
                <AlertDescription className="text-muted-foreground">
                    Perform the assessment slowly and stop if you feel any sharp or increasing pain. This is for guidance only.
                </AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter className="flex-col items-start gap-4 sm:flex-row sm:justify-between sm:items-center">
            <p className="text-xs text-muted-foreground">After performing the test, confirm the suggested phase to proceed.</p>
            <Button onClick={handleAcceptAssessment} size="lg" className="bg-accent hover:bg-accent/90">
              Accept Suggested Phase & Continue
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Re-assessment Section */}
      {!needsInitialAssessment && isReAssessmentMode && (
        <Card className="mb-8 shadow-xl border-accent bg-accent/10">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-accent-foreground flex items-center gap-2">
              <RefreshCw className="h-7 w-7" /> Phase Re-assessment
            </CardTitle>
            <CardDescription className="text-accent-foreground/80">
              Feeling stronger or like your progress has plateaued? Describe your current abilities and optionally upload a new medical document to see if a phase adjustment is recommended.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="reAssessmentFunctionalDescriptionInput" className="font-medium text-foreground">
                Describe Your Current Functional Abilities & Limitations NOW:
              </Label>
              <Textarea
                id="reAssessmentFunctionalDescriptionInput"
                value={reAssessmentFunctionalDescription || ""}
                onChange={(e) => handleFunctionalDescriptionChange(e.target.value, true)}
                placeholder="e.g., I can now walk for 30 minutes with minimal pain. Squats are easier but still challenging..."
                rows={3}
                className="mt-1 bg-background/70"
              />
              <p className="text-xs text-muted-foreground mt-1">Be specific about improvements or new challenges.</p>
            </div>
             <div>
                <Label htmlFor="reAssessmentMedicalDocument">Upload New Medical Document (Optional)</Label>
                <div className="relative mt-1">
                    <UploadCloud className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        id="reAssessmentMedicalDocument" 
                        type="file" 
                        onChange={handleReassessmentFileChange}
                        className="pl-10 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 bg-background/70"
                        accept="image/*,.pdf,.doc,.docx,.txt"
                    />
                </div>
                {reAssessmentDocument && <p className="text-xs text-muted-foreground mt-1">Ready to use: {reAssessmentDocument.name}</p>}
                {!reAssessmentDocument && userProfileForAssessment.medicalDocumentName && <p className="text-xs text-muted-foreground mt-1">If no new file is uploaded, AI will consider: <span className="italic">{userProfileForAssessment.medicalDocumentName}</span></p>}
             </div>
            <Button onClick={handleGetReAssessment} disabled={isLoadingReAssessment || !reAssessmentFunctionalDescription?.trim()} size="lg" className="bg-accent hover:bg-accent/90">
              {isLoadingReAssessment ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Brain className="mr-2 h-5 w-5" />}
              {isLoadingReAssessment ? "Re-analyzing..." : "Get AI Re-assessment"}
            </Button>
            
            {isLoadingReAssessment && !reAssessmentResult && (
              <div className="mt-6 space-y-6 pt-4 border-t border-accent/30 animate-pulse">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-3/4" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-8 w-1/2" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-12 w-full" />
                </div>
              </div>
            )}

            {reAssessmentResult && (
              <div className="mt-6 space-y-6 pt-4 border-t border-accent/30">
                <div>
                  <h3 className="text-lg font-semibold text-accent-foreground mb-1">AI Recommendation:</h3>
                  <p className="font-medium text-foreground">{reAssessmentResult.assessmentName}</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-accent-foreground mb-1">Consider Evaluating:</h3>
                  <ul className="list-disc list-inside space-y-1 pl-4">
                    {reAssessmentResult.relevantMilestonesToEvaluate.map((milestone, index) => (
                      <li key={index} className="text-sm text-foreground">{milestone}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-accent-foreground mb-1">New Suggested Phase:</h3>
                  <p className="text-xl font-bold text-foreground capitalize">{getStageDisplayName(reAssessmentResult.suggestedStartingPhase)}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-accent-foreground mb-1">AI Justification:</h3>
                  <p className="text-xs italic text-muted-foreground bg-background p-3 rounded-md shadow-sm">{reAssessmentResult.justification}</p>
                </div>
                <Alert variant="default" className="mt-6 bg-background">
                    <ShieldCheck className="h-5 w-5 text-accent" />
                    <AlertTitle className="font-semibold text-accent-foreground">Review Carefully</AlertTitle>
                    <AlertDescription className="text-muted-foreground">
                        Consider this AI suggestion. If you accept the new phase, your plan focus might shift.
                    </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
          {reAssessmentResult && (
            <CardFooter className="flex-col items-start gap-4 sm:flex-row sm:justify-end sm:items-center border-t border-accent/30 pt-4">
              <Button variant="outline" onClick={() => { setIsReAssessmentMode(false); setReAssessmentResult(null); }}>Keep Current Phase</Button>
              <Button onClick={handleAcceptReAssessment} size="lg" className="bg-accent hover:bg-accent/90">
                Accept New Phase & Update
              </Button>
            </CardFooter>
          )}
           {!reAssessmentResult && (
             <CardFooter className="border-t border-accent/30 pt-4">
                <Button variant="outline" onClick={() => setIsReAssessmentMode(false)}>Cancel Re-assessment</Button>
            </CardFooter>
           )}
        </Card>
      )}

      {/* Main Dashboard Content */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-headline">
              <Dumbbell className="text-primary" /> Your Current Plan: {currentPlan.name.replace("Phase 1", getStageDisplayName(userProfileForAssessment.currentRecoveryStage))}
            </CardTitle>
            <CardDescription>Stay consistent to achieve your goals. Current Stage: {getStageDisplayName(userProfileForAssessment.currentRecoveryStage)}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="flex justify-between text-sm text-muted-foreground mb-1">
                <span>Overall Progress</span>
                <span>{currentPlan.progress}%</span>
              </div>
              <Progress value={currentPlan.progress} className="w-full h-3" />
            </div>
            <ul className="space-y-2">
              {currentPlan.exercises.slice(0, 2).map((ex) => (
                <li key={ex.id} className={`flex items-center justify-between p-2 rounded-md ${ex.completed ? "bg-primary/10" : "bg-muted/50"}`}>
                  <span className={ex.completed ? "line-through text-muted-foreground" : ""}>{ex.name} ({ex.sets}x{ex.reps})</span>
                  {ex.completed ? (
                    <CheckCircle2 className="text-primary" />
                  ) : (
                    <Link href={`/form-correction/${ex.id}`} aria-label={`Start ${ex.name}`}>
                      <PlayCircle className="text-primary hover:text-primary/80 cursor-pointer"/>
                    </Link>
                  )}
                </li>
              ))}
              {currentPlan.exercises.length > 2 && (
                 <li className="text-sm text-primary hover:underline text-center pt-1">
                    <Link href="/my-plan">View all {currentPlan.exercises.length - 2} more...</Link>
                </li>
              )}
            </ul>
          </CardContent>
          <CardFooter>
            <Button className="w-full" asChild>
              <Link href="/my-plan">Go to My Plan</Link>
            </Button>
          </CardFooter>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-headline">
              <Activity className="text-accent" /> Quick Actions
            </CardTitle>
            <CardDescription>Your main actions at a glance.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button variant="default" size="lg" className="w-full justify-start gap-4" disabled={needsInitialAssessment}>
              <PlayCircle />
              <span>Start Next Exercise</span>
            </Button>
            <Button variant="outline" size="lg" className="w-full justify-start gap-4" onClick={handleLogSymptoms}>
              <Edit />
              <span>Log Symptoms/Pain</span>
            </Button>
            {!needsInitialAssessment && !isReAssessmentMode && (
              <Button variant="outline" size="lg" className="w-full justify-start gap-4" onClick={() => { setIsReAssessmentMode(true); setReAssessmentFunctionalDescription(userProfileForAssessment.functionalDescription); setReAssessmentResult(null); }}>
                <RefreshCw />
                <span>Re-assess My Phase</span>
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-headline">
              <Target className="text-primary" /> Upcoming Milestones
            </CardTitle>
            <CardDescription>Keep an eye on your recovery targets.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {upcomingMilestones.map((milestone) => (
                <li key={milestone.name} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                  <span>{milestone.name}</span>
                  <span className="text-xs text-muted-foreground">{milestone.targetDate}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="secondary" className="w-full" asChild>
                <Link href="/milestones">View All Milestones</Link>
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="lg:col-span-2 shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-headline">
              <Activity className="text-primary" /> Recent Activity
            </CardTitle>
            <CardDescription>A log of your recent actions and achievements.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {recentActivity.map((activity, index) => (
                <li key={index} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                  <div>
                    <span className="font-medium">{activity.name}</span>
                    <span className={`text-xs ml-2 px-1.5 py-0.5 rounded-full ${activity.status === 'completed' || activity.status === 'achieved' ? 'bg-primary/20 text-primary' : 'bg-secondary text-secondary-foreground'}`}>
                      {activity.type === "exercise" ? "Exercise" : activity.type === "milestone" ? "Milestone" : "Update"}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </li>
              ))}
            </ul>
          </CardContent>
           <CardFooter>
            <Button variant="secondary" className="w-full" asChild>
                <Link href="/progress">View Full Progress</Link>
            </Button>
          </CardFooter>
        </Card>

      </div>
    </div>
  );
}

    