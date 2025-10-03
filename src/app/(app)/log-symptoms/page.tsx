
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { AlertCircle, Brain, Loader2, UserCheck, RefreshCw } from "lucide-react";
import { suggestPainProtocol } from "@/ai/flows/suggest-pain-protocol-flow";
import type { SuggestPainProtocolInput, SuggestPainProtocolOutput } from "@/ai/flows/suggest-pain-protocol-flow";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Link from "next/link";

// Mock User Data (replace with actual data from auth/context or profile page)
const MOCK_USER_PROFILE = {
  currentInjury: "Right knee sprain",
  recoveryStage: "mid-stage rehabilitation",
};

export default function LogSymptomsPage() {
  const { toast } = useToast();
  const [painDescription, setPainDescription] = useState("");
  const [isLoadingProtocol, setIsLoadingProtocol] = useState(false);
  const [aiProtocol, setAiProtocol] = useState<SuggestPainProtocolOutput | null>(null);

  const handleGetAdvice = async () => {
    if (!painDescription.trim()) {
      toast({
        title: "Description Needed",
        description: "Please describe your pain before getting advice.",
        variant: "destructive",
      });
      return;
    }
    setIsLoadingProtocol(true);
    setAiProtocol(null);
    try {
      const input: SuggestPainProtocolInput = {
        currentInjury: MOCK_USER_PROFILE.currentInjury,
        painDescription: painDescription,
        recoveryStage: MOCK_USER_PROFILE.recoveryStage,
      };
      const protocol = await suggestPainProtocol(input);
      setAiProtocol(protocol);
      toast({
        title: "AI Advice Generated",
        description: "Review the suggested protocol below.",
      });
    } catch (error) {
      console.error("Failed to generate pain protocol:", error);
      toast({
        title: "Error Generating Advice",
        description: "Could not generate advice. Please try again.",
        variant: "destructive",
      });
    }
    setIsLoadingProtocol(false);
  };

  const getAnatomyHint = (injuryDescription: string): string => {
    const injury = injuryDescription.toLowerCase();
    let hint = "human anatomy"; // Default

    if (injury.includes("knee")) {
      hint = "knee anatomy";
    } else if (injury.includes("shoulder")) {
      hint = "shoulder anatomy";
    } else if (injury.includes("ankle")) {
      hint = "ankle anatomy";
    } else if (injury.includes("hip")) {
      hint = "hip anatomy";
    } else if (injury.includes("back") || injury.includes("spine")) {
      hint = "spine anatomy";
    } else if (injury.includes("wrist") || injury.includes("hand")) {
      hint = "hand anatomy";
    } else if (injury.includes("elbow")) {
      hint = "elbow anatomy";
    } else if (injury.includes("neck")) {
      hint = "neck anatomy";
    } else if (injury.includes("foot") || injury.includes("toe")) {
      hint = "foot anatomy";
    }

    // Ensure the hint is max two words for conciseness
    const hintWords = hint.split(" ");
    if (hintWords.length > 2) {
      return `${hintWords[0]} ${hintWords[1]}`;
    }
    return hint;
  }

  const anatomyHint = getAnatomyHint(MOCK_USER_PROFILE.currentInjury);

  return (
    <div className="container mx-auto py-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <UserCheck className="text-primary" /> Log Your Symptoms
          </CardTitle>
          <CardDescription>
            Describe your current pain or discomfort. The AI will suggest a general protocol based on your input and current injury ({MOCK_USER_PROFILE.currentInjury} - {MOCK_USER_PROFILE.recoveryStage}).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div>
              <Label htmlFor="painDescription" className="text-lg font-semibold">
                Describe Your Pain
              </Label>
              <p className="text-sm text-muted-foreground mb-2">
                Be specific about the location (e.g., "inner side of my right knee", "front of my shoulder when lifting arm"), type of pain (e.g., "sharp", "dull ache", "burning", "radiating down my leg"), intensity (0-10), and what makes it better or worse.
              </p>
              <Textarea
                id="painDescription"
                value={painDescription}
                onChange={(e) => setPainDescription(e.target.value)}
                placeholder="e.g., Sharp pain (7/10) on the outer side of my left ankle when I try to point my toes upwards. It's worse after walking for 10 minutes."
                rows={8}
                className="text-base"
              />
            </div>
            <div className="flex flex-col items-center">
              <Image
                src="https://placehold.co/300x500.png"
                alt="Human anatomy placeholder"
                data-ai-hint={anatomyHint}
                width={300}
                height={500}
                className="rounded-md border shadow-md"
              />
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Use the text area to describe where you feel the pain on your body.
              </p>
            </div>
          </div>
          <Button onClick={handleGetAdvice} disabled={isLoadingProtocol} size="lg" className="w-full md:w-auto">
            {isLoadingProtocol ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Brain className="mr-2 h-5 w-5" />
            )}
            {isLoadingProtocol ? "Getting Advice..." : "Get AI Advice"}
          </Button>
        </CardContent>
      </Card>

      {isLoadingProtocol && !aiProtocol && (
        <Card className="mt-8 shadow-lg">
            <CardHeader>
                <CardTitle className="font-headline text-xl flex items-center gap-2"><Loader2 className="animate-spin text-primary"/> Thinking...</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                <div className="h-4 bg-muted rounded w-full animate-pulse"></div>
                <div className="h-4 bg-muted rounded w-5/6 animate-pulse"></div>
            </CardContent>
        </Card>
      )}

      {aiProtocol && (
        <Card className="mt-8 shadow-xl border-primary bg-primary/5">
          <CardHeader>
            <CardTitle className="font-headline text-xl flex items-center gap-2 text-primary">
              <Brain className="h-6 w-6" /> AI Suggested Protocol
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-lg mb-1">Suggested Actions:</h4>
              <p className="text-sm whitespace-pre-line bg-background p-3 rounded-md shadow-sm">{aiProtocol.suggestedProtocol}</p>
            </div>
            {aiProtocol.precautions && (
              <div>
                <h4 className="font-semibold text-lg mb-1 flex items-center gap-1 text-destructive">
                    <AlertCircle className="h-5 w-5"/> Precautions:
                </h4>
                <Alert variant="destructive" className="bg-destructive/10">
                    <AlertDescription className="whitespace-pre-line text-destructive/90">{aiProtocol.precautions}</AlertDescription>
                </Alert>
              </div>
            )}
            <Alert variant="default" className="mt-6 bg-accent/10 border-accent">
                <AlertCircle className="h-5 w-5 text-accent" />
                <AlertTitle className="font-semibold text-accent">Important Reminder</AlertTitle>
                <AlertDescription className="text-accent/80">
                    This advice is AI-generated and not a substitute for professional medical assessment. If your pain is severe, worsens, or you are concerned, please consult your physiotherapist or a healthcare professional. Consider resting if symptoms are significant.
                </AlertDescription>
            </Alert>
            <div className="mt-6 rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
                <div className="flex items-start gap-4">
                    <div>
                        <RefreshCw className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-semibold text-base">Has Your Condition Changed?</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                            If these new symptoms represent a significant change in your functional abilities, you may benefit from re-assessing your recovery phase. This can help the AI suggest an updated exercise plan.
                        </p>
                        <Button asChild className="mt-3">
                            <Link href="/dashboard">Re-assess on Dashboard</Link>
                        </Button>
                    </div>
                </div>
              </div>
          </CardContent>
           <CardFooter>
            <p className="text-xs text-muted-foreground">Always listen to your body and prioritize safety.</p>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
