
"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { Milestone } from "@/types";
import { Award, CheckCircle2, Loader2, PlusCircle, CalendarDays, Flag, Edit3, PartyPopper, Download, QrCode } from "lucide-react";
import { format, differenceInDays } from 'date-fns';
import Image from "next/image";

// Mock User Data (replace with actual data from auth/context)
const MOCK_USER_NAME = "Alex Johnson"; // Placeholder for user's name
const MOCK_USER_PHOTO = "https://placehold.co/100x100.png"; // Placeholder for user's photo

// Mock Data
const MOCK_MILESTONES: Milestone[] = [
  { id: "m1", userId: "user1", name: "Pain-free walking for 10 minutes", status: "achieved", completionDate: new Date("2024-07-15"), targetDate: new Date("2024-07-20"), assignedDate: new Date("2024-07-10"), description: "Able to walk continuously without significant pain." },
  { id: "mClear", userId: "user1", name: "Cleared for Injury!", status: "achieved", completionDate: new Date("2024-07-25"), targetDate: new Date("2024-07-25"), assignedDate: new Date("2024-07-01"), description: "Congratulations on completing all phases of your rehabilitation and reaching your recovery goals!" },
  { id: "m2", userId: "user1", name: "Achieve 90-degree knee flexion", status: "in-progress", targetDate: new Date("2024-08-10"), assignedDate: new Date("2024-07-20"), description: "Improve range of motion in the affected knee." },
  { id: "m3", userId: "user1", name: "Single leg stance for 30 seconds", status: "pending", targetDate: new Date("2024-08-25"), assignedDate: new Date("2024-08-10"), description: "Enhance balance and stability." },
  { id: "m4", userId: "user1", name: "Return to light jogging", status: "pending", description: "Gradual return to impact activities.", assignedDate: new Date("2024-08-20") },
];

export default function MilestonesPage() {
  const [milestones, setMilestones] = useState<Milestone[]>(MOCK_MILESTONES.sort((a,b) => {
    // Sort logic to keep "Cleared" at the top if achieved, then by status and date
    if (a.name === "Cleared for Injury!" && a.status === 'achieved') return -1;
    if (b.name === "Cleared for Injury!" && b.status === 'achieved') return 1;
    if (a.status === 'achieved' && b.status !== 'achieved') return 1;
    if (a.status !== 'achieved' && b.status === 'achieved') return -1;
    if (a.targetDate && b.targetDate) return new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime();
    return 0;
  }));
  // TODO: Add functionality to add/edit milestones via a Dialog

  const getStatusBadgeVariant = (status: Milestone['status']): "default" | "secondary" | "outline" | "destructive" => {
    switch (status) {
      case 'achieved': return 'default'; 
      case 'in-progress': return 'secondary';
      case 'pending': return 'outline';
      case 'missed': return 'destructive';
      default: return 'outline';
    }
  };

  const calculateProgress = (milestone: Milestone): number => {
    if (milestone.status === 'achieved') return 100;
    if (milestone.status === 'pending') return 10;
    if (!milestone.targetDate || !milestone.assignedDate) return 50; // Default for in-progress without dates
    
    const today = new Date();
    const target = new Date(milestone.targetDate);
    const assigned = new Date(milestone.assignedDate);
    
    const totalDuration = differenceInDays(target, assigned);
    if (totalDuration <= 0) return 50; // Avoid division by zero
    
    const elapsedDuration = differenceInDays(today, assigned);
    const progress = Math.min(100, Math.max(0, (elapsedDuration / totalDuration) * 100));
    
    return Math.max(10, progress); // Ensure "in-progress" shows at least 10%
  };


  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
            <Award className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold font-headline text-foreground">My Milestones</h1>
        </div>
        <Button disabled> {/* TODO: Implement Add Milestone Dialog */}
          <PlusCircle className="mr-2 h-5 w-5" /> Add New Milestone
        </Button>
      </div>

      {milestones.length === 0 && (
        <Card className="text-center py-10 shadow-md">
          <CardHeader>
            <Award className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <CardTitle className="font-headline">No Milestones Yet</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>Start by adding your first recovery goal!</CardDescription>
          </CardContent>
          <CardFooter className="justify-center">
            <Button disabled>Add First Milestone</Button>
          </CardFooter>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {milestones.map((milestone) => {
          const certificateImageURL = "https://placehold.co/1200x630.png"; // Defined for reuse (social media friendly size)
          if (milestone.name === "Cleared for Injury!" && milestone.status === 'achieved') {
            return (
              <Card key={milestone.id} className="lg:col-span-3 shadow-xl hover:shadow-2xl transition-shadow duration-300 flex flex-col bg-gradient-to-br from-primary/20 via-background to-background dark:from-primary/30 dark:to-card border-2 border-primary/50 overflow-hidden">
                <CardHeader className="text-center items-center pt-8">
                  <PartyPopper className="h-16 w-16 text-primary mb-4" />
                  <CardTitle className="font-headline text-3xl text-primary">{milestone.name}</CardTitle>
                  {milestone.description && <CardDescription className="mt-1 text-lg text-foreground/80">{milestone.description}</CardDescription>}
                </CardHeader>
                <CardContent className="flex-grow flex flex-col items-center justify-center p-6">
                  {/* Certificate Design */}
                  <div className="relative w-full max-w-lg h-auto aspect-[1200/630] rounded-lg overflow-hidden shadow-lg border border-primary/30 bg-card p-6 flex flex-col items-center justify-center text-center">
                    <div className="absolute top-4 right-4">
                        <QrCode className="h-16 w-16 text-foreground/80"/>
                    </div>
                    <Image
                        src={MOCK_USER_PHOTO}
                        alt={MOCK_USER_NAME}
                        width={100}
                        height={100}
                        className="rounded-full ring-4 ring-primary ring-offset-4 ring-offset-card mb-4"
                        data-ai-hint="person portrait"
                    />
                    <p className="text-sm text-muted-foreground uppercase tracking-wider">This certifies that</p>
                    <p className="text-4xl font-bold font-headline text-primary my-2">{MOCK_USER_NAME}</p>
                    <p className="text-center text-base text-foreground/80">has successfully completed their physiotherapy program on <br/> {milestone.completionDate ? format(new Date(milestone.completionDate), "MMMM dd, yyyy") : 'this day'}.</p>
                    <p className="text-xs text-muted-foreground mt-4">Issued by AbsolutePhysio</p>
                  </div>
                </CardContent>
                <CardFooter className="border-t pt-6 justify-center bg-background/30 flex-col sm:flex-row items-center gap-4">
                  <p className="text-sm text-muted-foreground">Share your achievement!</p>
                  <Button
                    asChild
                  >
                    <a
                      href={certificateImageURL}
                      download={`AbsolutePhysio_Certificate_${MOCK_USER_NAME.replace(/\s/g, '_')}.png`}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download Certificate
                    </a>
                  </Button>
                </CardFooter>
              </Card>
            );
          }
          // Default milestone card
          return (
            <Card key={milestone.id} className={`shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col ${milestone.status === 'achieved' ? 'bg-primary/10 border-primary/20' : 'bg-card'}`}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="font-headline text-xl">{milestone.name}</CardTitle>
                  {milestone.status === 'achieved' && <CheckCircle2 className="h-6 w-6 text-primary" />}
                  {milestone.status === 'in-progress' && <Loader2 className="h-6 w-6 text-accent animate-spin" />}
                  {milestone.status === 'pending' && <Flag className="h-6 w-6 text-muted-foreground" />}
                </div>
                {milestone.description && <CardDescription className="mt-1 text-sm">{milestone.description}</CardDescription>}
              </CardHeader>
              <CardContent className="flex-grow space-y-3">
                <div>
                  <Badge variant={getStatusBadgeVariant(milestone.status)} className="capitalize text-xs">
                    {milestone.status.replace('-', ' ')}
                  </Badge>
                </div>
                {milestone.targetDate && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <CalendarDays className="mr-2 h-4 w-4" />
                    Target: {format(new Date(milestone.targetDate), "MMM dd, yyyy")}
                  </div>
                )}
                {milestone.completionDate && milestone.status === 'achieved' && (
                  <div className="flex items-center text-sm text-primary">
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Achieved: {format(new Date(milestone.completionDate), "MMM dd, yyyy")}
                  </div>
                )}
                {(milestone.status === 'in-progress' || milestone.status === 'pending') && (
                  <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>Progress</span>
                          <span>{Math.round(calculateProgress(milestone))}%</span>
                      </div>
                      <Progress value={calculateProgress(milestone)} className="h-2" />
                  </div>
                )}
              </CardContent>
              <CardFooter className="border-t pt-4">
                <Button variant="outline" size="sm" className="w-full" disabled> {/* TODO: Implement Edit Milestone */}
                  <Edit3 className="mr-2 h-4 w-4" /> Edit Milestone
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

    