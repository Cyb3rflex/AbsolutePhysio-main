
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { generateExercisePlan } from "@/ai/flows/generate-exercise-plan";
import type { UserExercise, AIGeneratedPlan, AIExerciseDetail, WeeklyScheduleDay } from "@/types";
import { ClipboardList, PlayCircle, PlusCircle, Loader2, Info, CheckCircle2, XCircle, CalendarDays, Zap, Coffee } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

// Mock User Data (replace with actual data from auth/context)
const MOCK_USER_PROFILE = {
  injuryHistory: ["Old ACL tear (left knee)", "Mild rotator cuff strain (right shoulder)"],
  currentInjury: "Right knee sprain",
  recoveryStage: "early rehabilitation",
};

const MOCK_ASSIGNED_EXERCISES: UserExercise[] = [
  { id: "ue1", userId: "user1", exerciseId: "ex1", exerciseName: "Quad Sets", description: "Tighten your thigh muscle. Hold for 5-10 seconds.", assignedDate: new Date(), sets: 3, reps: 10, status: "assigned" },
  { id: "ue2", userId: "user1", exerciseId: "ex2", exerciseName: "Heel Slides", description: "Slide your heel towards your buttock, bending your knee.", assignedDate: new Date(), sets: 3, reps: 15, status: "in-progress" },
  { id: "ue3", userId: "user1", exerciseId: "ex3", exerciseName: "Straight Leg Raises", description: "Lift your leg straight up about 6-12 inches off the floor.", assignedDate: new Date(), sets: 3, reps: 20, status: "completed" },
  { id: "ue4", userId: "user1", exerciseId: "ex4", exerciseName: "Wall Squats", description: "Lean against a wall and slide down into a squat position.", assignedDate: new Date(), sets: 2, reps: 12, status: "skipped" },
];

export default function MyPlanPage() {
  const { toast } = useToast();
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<AIGeneratedPlan | null>(null);
  const [assignedExercises, setAssignedExercises] = useState<UserExercise[]>(MOCK_ASSIGNED_EXERCISES);

  // Form state for AI plan generation
  const [currentInjury, setCurrentInjury] = useState(MOCK_USER_PROFILE.currentInjury);
  const [recoveryStage, setRecoveryStage] = useState(MOCK_USER_PROFILE.recoveryStage);
  const [injuryHistory, setInjuryHistory] = useState(MOCK_USER_PROFILE.injuryHistory.join(", "));

  const handleGeneratePlan = async () => {
    setIsLoadingPlan(true);
    setGeneratedPlan(null);
    try {
      const plan = await generateExercisePlan({
        currentInjury,
        recoveryStage,
        injuryHistory: injuryHistory.split(",").map(s => s.trim()).filter(s => s),
      });
      setGeneratedPlan(plan);
      toast({
        title: "Exercise Plan Generated",
        description: "Review your new personalized plan below.",
      });
    } catch (error) {
      console.error("Failed to generate plan:", error);
      toast({
        title: "Error Generating Plan",
        description: "Could not generate a plan. Please try again.",
        variant: "destructive",
      });
    }
    setIsLoadingPlan(false);
  };
  
  const handleAcceptPlan = () => {
    if (!generatedPlan || !generatedPlan.detailedExercises) return;
    
    const newExercises: UserExercise[] = generatedPlan.detailedExercises.map((ex, index) => ({
      id: `ai-gen-${Date.now()}-${index}`, // Temporary ID
      userId: "currentUser", // Replace with actual user ID
      // Create a mock exerciseId. In a real app, you'd link to existing Exercise type or create new ones.
      exerciseId: ex.name.toLowerCase().replace(/\s+/g, '-').replace(/[()]/g, ''), 
      exerciseName: ex.name,
      description: ex.description,
      assignedDate: new Date(),
      sets: ex.sets,
      reps: ex.reps,
      status: "assigned",
    }));

    // Replace MOCK_ASSIGNED_EXERCISES with the new plan's exercises for demonstration
    // Or you might want to merge or append depending on desired behavior
    setAssignedExercises(newExercises); 
    
    setGeneratedPlan(null); // Clear generated plan display
    toast({
      title: "Plan Exercises Added!",
      description: "The detailed exercises from the AI plan have been added to your 'Assigned Exercises' list. The weekly schedule is a suggestion for how to organize them.",
      duration: 7000,
    });
  };

  const getStatusBadge = (status: UserExercise['status']) => {
    switch (status) {
      case 'assigned': return <Badge variant="outline">Assigned</Badge>;
      case 'in-progress': return <Badge variant="secondary">In Progress</Badge>;
      case 'completed': return <Badge variant="default" className="bg-primary hover:bg-primary/90">Completed</Badge>;
      case 'skipped': return <Badge variant="destructive">Skipped</Badge>;
      default: return null;
    }
  }

  const getStatusIcon = (status: UserExercise['status']) => {
    switch (status) {
      case 'assigned': return <Info className="h-5 w-5 text-blue-500" />;
      case 'in-progress': return <Loader2 className="h-5 w-5 text-yellow-500 animate-spin" />;
      case 'completed': return <CheckCircle2 className="h-5 w-5 text-primary" />;
      case 'skipped': return <XCircle className="h-5 w-5 text-destructive" />;
      default: return null;
    }
  }


  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold font-headline text-foreground">My Exercise Plan</h1>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-5 w-5" />
              Generate New Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-headline text-2xl">Generate Personalized Plan</DialogTitle>
              <DialogDescription>
                Provide your current details for the AI to create a tailored exercise plan and weekly schedule.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="currentInjury" className="text-right col-span-1">
                  Current Injury
                </Label>
                <Input id="currentInjury" value={currentInjury} onChange={(e) => setCurrentInjury(e.target.value)} className="col-span-3" placeholder="e.g., Right knee sprain" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="recoveryStage" className="text-right col-span-1">
                  Recovery Stage
                </Label>
                <Select value={recoveryStage} onValueChange={setRecoveryStage}>
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select stage" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="early rehabilitation">Early Rehabilitation</SelectItem>
                        <SelectItem value="mid-stage rehabilitation">Mid-Stage Rehabilitation</SelectItem>
                        <SelectItem value="late-stage rehabilitation">Late-Stage Rehabilitation</SelectItem>
                        <SelectItem value="maintenance">Maintenance/Prevention</SelectItem>
                    </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="injuryHistory" className="text-right col-span-1">
                  Injury History
                </Label>
                <Textarea id="injuryHistory" value={injuryHistory} onChange={(e) => setInjuryHistory(e.target.value)} className="col-span-3" placeholder="Comma-separated, e.g., ACL tear, shoulder impingement" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { /* Close dialog */ }}>Cancel</Button>
              <Button type="submit" onClick={handleGeneratePlan} disabled={isLoadingPlan}>
                {isLoadingPlan && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoadingPlan ? "Generating..." : "Generate Plan"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoadingPlan && !generatedPlan && (
         <Card className="mb-8 shadow-lg">
            <CardHeader className="flex flex-row items-center gap-3">
                <Loader2 className="h-7 w-7 animate-spin text-primary"/>
                <CardTitle className="font-headline text-2xl">Generating Your New Plan...</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Our AI is preparing your personalized plan and weekly schedule. This might take a few moments.</p>
                 <div className="space-y-2 mt-4">
                    <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                    <div className="h-4 bg-muted rounded w-full animate-pulse"></div>
                    <div className="h-4 bg-muted rounded w-5/6 animate-pulse"></div>
                </div>
            </CardContent>
        </Card>
      )}

      {generatedPlan && (
        <Card className="mb-8 bg-primary/10 border-primary shadow-xl">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-primary-foreground">AI Generated Plan Suggestion</CardTitle>
            <CardDescription className="text-primary-foreground/80">
              {generatedPlan.overallNotes || "Here's a plan tailored for you, including a suggested weekly schedule. Review and accept if it looks good."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-3 text-primary-foreground/90">Suggested Weekly Schedule:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-3">
                {generatedPlan.weeklySchedule.map((dayPlan) => (
                  <Card key={dayPlan.day} className={`shadow-md ${dayPlan.type === 'rest' ? 'bg-muted/70' : 'bg-background'}`}>
                    <CardHeader className="pb-2 pt-3">
                      <CardTitle className="text-base font-headline flex items-center gap-2">
                        {dayPlan.type === 'workout' ? <Zap className="h-5 w-5 text-primary" /> : <Coffee className="h-5 w-5 text-accent" />}
                        {dayPlan.day}
                        <Badge variant={dayPlan.type === 'rest' ? 'secondary' : 'default'} className="ml-auto capitalize text-xs">
                          {dayPlan.type}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-1 pb-3 text-xs">
                      {dayPlan.type === 'workout' && dayPlan.exercises && dayPlan.exercises.length > 0 ? (
                        <ul className="list-disc list-inside space-y-0.5 pl-1 text-muted-foreground">
                          {dayPlan.exercises.map((exName, i) => <li key={i}>{exName}</li>)}
                        </ul>
                      ) : dayPlan.type === 'rest' ? (
                        <p className="text-muted-foreground italic">Rest and recover.</p>
                      ) : (
                        <p className="text-muted-foreground italic">No activities planned.</p>
                      )}
                      {dayPlan.notes && <p className="mt-1.5 text-muted-foreground/80 italic border-t pt-1.5">Note: {dayPlan.notes}</p>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            
            <Separator className="my-6 bg-primary/30" />

            <div>
              <h3 className="text-xl font-semibold mb-3 text-primary-foreground/90">Detailed Exercises:</h3>
              <div className="space-y-3">
                {generatedPlan.detailedExercises.map((ex, index) => (
                  <Card key={index} className="bg-background/80 shadow">
                    <CardHeader className="pb-2 pt-4">
                      <CardTitle className="text-md font-headline">{ex.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 pb-3">
                      <p className="text-xs text-muted-foreground mb-1">{ex.description}</p>
                      <Badge variant="outline">Sets: {ex.sets}</Badge> <Badge variant="outline">Reps: {ex.reps}</Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2 border-t pt-4">
            <Button variant="outline" onClick={() => setGeneratedPlan(null)}>Discard</Button>
            <Button onClick={handleAcceptPlan}>Add Exercises to My Plan</Button>
          </CardFooter>
        </Card>
      )}

      {assignedExercises.length === 0 && !generatedPlan && !isLoadingPlan && (
         <Alert className="mb-6 border-primary bg-primary/5">
            <Info className="h-5 w-5 text-primary" />
            <AlertTitle className="font-headline text-primary">No Exercises Assigned</AlertTitle>
            <AlertDescription className="text-primary/80">
                You don't have any exercises in your current plan. Try generating a new plan using your latest injury information.
            </AlertDescription>
        </Alert>
      )}

      {assignedExercises.length > 0 && (
        <>
        <div className="mb-6">
            <h2 className="text-2xl font-semibold font-headline text-foreground flex items-center gap-2">
                <CalendarDays className="text-primary h-7 w-7"/> Assigned Exercises
            </h2>
            <p className="text-muted-foreground">These are the exercises currently part of your active plan.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assignedExercises.map((ue) => (
            <Card key={ue.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
                <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="font-headline text-xl">{ue.exerciseName || "Exercise"}</CardTitle>
                    {getStatusIcon(ue.status)}
                </div>
                <CardDescription>{ue.sets} sets of {ue.reps} reps</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{ue.description || 'No description available.'}</p>
                  {getStatusBadge(ue.status)}
                </CardContent>
                <CardFooter>
                <Button className="w-full" asChild disabled={ue.status === 'completed' || ue.status === 'skipped'}>
                    <Link href={`/form-correction/${ue.exerciseId}`}>
                    <PlayCircle className="mr-2 h-5 w-5" />
                    {ue.status === 'in-progress' ? 'Continue Exercise' : 'Start Exercise'}
                    </Link>
                </Button>
                </CardFooter>
            </Card>
            ))}
        </div>
        </>
      )}
    </div>
  );
}
