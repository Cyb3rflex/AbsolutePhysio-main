
"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress as ShadProgress } from "@/components/ui/progress"; // Renamed to avoid conflict
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, LineChart as LucideLineChart, CheckCircle, Award, Activity, Brain, FileSpreadsheet, TrendingUp, ClipboardCheck, FileDown } from "lucide-react";
import { Bar, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid, LineChart, ComposedChart } from "recharts";
import { summarizePerformanceInsights } from "@/ai/flows/summarize-performance-insights";
import type { AIPerformanceSummary } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";


const MOCK_PROGRESS_DATA = {
    overallProgress: 75, // percentage
    currentPhase: "early rehabilitation", // Use the key directly
    currentPhaseDisplay: "Phase 1 - Early Rehabilitation", // Use a separate field for display
    completedExercises: 25,
    totalAssignedExercises: 35,
    streak: 7, // days
    averageFormScore: 4.2, // out of 5
    weeklyPerformance: [
        { week: "Week 1", exercisesDone: 5, formScore: 3.8 },
        { week: "Week 2", exercisesDone: 7, formScore: 4.0 },
        { week: "Week 3", exercisesDone: 6, formScore: 4.1 },
        { week: "Week 4", exercisesDone: 8, formScore: 4.5 },
    ],
    painLevelData: [ // Pain level 0-10
        { date: "Mon", pain: 4 }, { date: "Tue", pain: 3 }, { date: "Wed", pain: 3 }, { date: "Thu", pain: 2 }, { date: "Fri", pain: 2 }, { date: "Sat", pain: 1 }, { date: "Sun", pain: 1 }
    ],
    commonFormErrors: ["Knee valgus during squat", "Shoulder hiking during row", "Arching back in plank"]
};


export default function ProgressPage() {
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState("last_month");
  const [insightsInput, setInsightsInput] = useState("");
  const [aiSummary, setAiSummary] = useState<AIPerformanceSummary | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  // TODO: Fetch real data based on timeRange

  const handleGetInsights = async () => {
    if (!insightsInput.trim()) {
        toast({ title: "Input Required", description: "Please describe your recent progress or challenges.", variant: "destructive"});
        return;
    }
    setIsLoadingSummary(true);
    setAiSummary(null);
    try {
        // In a real app, you'd compile progressData based on user's actual exercise logs.
        // For now, we use the user's input + some mock context.
        const compiledProgressData = `User notes: ${insightsInput}. \nCompleted ${MOCK_PROGRESS_DATA.completedExercises}/${MOCK_PROGRESS_DATA.totalAssignedExercises} exercises. Average form score: ${MOCK_PROGRESS_DATA.averageFormScore}/5. Common errors: ${MOCK_PROGRESS_DATA.commonFormErrors.join(', ')}.`;
        
        const summary = await summarizePerformanceInsights({
            progressData: compiledProgressData,
            currentInjury: "Right Knee Sprain", // This should come from user profile
            recoveryStage: MOCK_PROGRESS_DATA.currentPhase // Correctly use the key
        });
        setAiSummary(summary);
    } catch (error) {
        console.error("Failed to get insights:", error);
        toast({ title: "Error", description: "Could not fetch AI insights. Please try again.", variant: "destructive"});
    }
    setIsLoadingSummary(false);
  };


  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
            <LucideLineChart className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold font-headline text-foreground">My Progress</h1>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Select time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="last_week">Last 7 Days</SelectItem>
            <SelectItem value="last_month">Last 30 Days</SelectItem>
            <SelectItem value="last_3_months">Last 3 Months</SelectItem>
            <SelectItem value="all_time">All Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{MOCK_PROGRESS_DATA.overallProgress}%</div>
            <p className="text-xs text-muted-foreground">of {MOCK_PROGRESS_DATA.currentPhaseDisplay}</p>
            <ShadProgress value={MOCK_PROGRESS_DATA.overallProgress} className="h-2 mt-1" />
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Exercises</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{MOCK_PROGRESS_DATA.completedExercises} / {MOCK_PROGRESS_DATA.totalAssignedExercises}</div>
            <p className="text-xs text-muted-foreground">in selected period</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Consistency Streak</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{MOCK_PROGRESS_DATA.streak} days</div>
            <p className="text-xs text-muted-foreground">Keep it up!</p>
          </CardContent>
        </Card>
         <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Form Score</CardTitle>
            <BarChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{MOCK_PROGRESS_DATA.averageFormScore} / 5</div>
            <p className="text-xs text-muted-foreground">Focus on technique</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Weekly Performance</CardTitle>
            <CardDescription>Exercises completed and average form score per week.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full">
            <ResponsiveContainer>
              <ComposedChart data={MOCK_PROGRESS_DATA.weeklyPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" fontSize={12} />
                <YAxis yAxisId="left" label={{ value: 'Exercises', angle: -90, position: 'insideLeft', fontSize: 12, offset: -5 }} fontSize={12} />
                <YAxis yAxisId="right" orientation="right" label={{ value: 'Form Score', angle: 90, position: 'insideRight', fontSize: 12 }} fontSize={12} domain={[0, 5]}/>
                <Tooltip />
                <Legend verticalAlign="top" height={36}/>
                <Bar yAxisId="left" dataKey="exercisesDone" name="Exercises Done" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="formScore" name="Avg Form Score" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }}/>
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Pain Levels (Last 7 Days)</CardTitle>
            <CardDescription>Track your pain levels over time (0-10 scale).</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full">
            <ResponsiveContainer>
                <LineChart data={MOCK_PROGRESS_DATA.painLevelData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" fontSize={12}/>
                    <YAxis domain={[0, 10]} label={{ value: 'Pain Level', angle: -90, position: 'insideLeft', fontSize: 12, offset: -5 }} fontSize={12}/>
                    <Tooltip />
                    <Legend verticalAlign="top" height={36}/>
                    <Line type="monotone" dataKey="pain" name="Pain Level" stroke="hsl(var(--destructive))" strokeWidth={2} activeDot={{ r: 8 }} />
                </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

       {/* Clinical Reporting Section */}
       <Card className="mb-8 shadow-xl border-accent bg-accent/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline text-accent-foreground"><FileSpreadsheet className="h-6 w-6 text-accent"/> Clinical Summary & Reporting</CardTitle>
          <CardDescription className="text-accent-foreground/80">A summary of your progress for clinical reviews and insurance purposes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2"><TrendingUp className="h-5 w-5"/> Key Improvements</h3>
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Pain level decreased by 75% over the last 30 days.</li>
                    <li>Knee flexion range of motion increased by 20 degrees.</li>
                    <li>Consistently completed 90% of assigned exercises this week.</li>
                </ul>
            </div>
            <div>
                 <h3 className="text-lg font-semibold mb-2 flex items-center gap-2"><ClipboardCheck className="h-5 w-5"/> Insurance Information</h3>
                 <div className="text-sm text-muted-foreground space-y-1">
                    <p>Common claim codes for <span className="font-medium text-foreground">{MOCK_PROGRESS_DATA.currentPhaseDisplay}</span>:</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                        <Badge variant="outline">CPT 97110: Therapeutic Exercise</Badge>
                        <Badge variant="outline">CPT 97112: Neuromuscular Re-education</Badge>
                        <Badge variant="outline">CPT 97530: Therapeutic Activities</Badge>
                    </div>
                    <p className="text-xs italic pt-2">Note: These are examples. Actual codes depend on your insurer and specific treatment. Consult your provider.</p>
                 </div>
            </div>
        </CardContent>
        <CardFooter className="items-center">
            <Button disabled>
                <FileDown className="mr-2 h-4 w-4"/> Export Progress Report
            </Button>
            <p className="text-xs text-muted-foreground ml-4">Feature coming soon.</p>
        </CardFooter>
      </Card>
      
      {/* AI Performance Insights */}
      <Card className="mb-8 shadow-xl border-primary bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline text-primary"><Brain className="h-6 w-6"/> AI Performance Insights</CardTitle>
          <CardDescription className="text-primary/80">Get an AI-powered summary of your performance. Describe any specific challenges or successes you've experienced recently.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 mb-4">
            <Label htmlFor="insightsInput">Your Notes for AI (Optional):</Label>
            <Textarea 
                id="insightsInput"
                value={insightsInput} 
                onChange={(e) => setInsightsInput(e.target.value)}
                placeholder="e.g., I've been struggling with knee pain during squats, but my ankle mobility feels much better."
                className="bg-background"
            />
          </div>
          <Button onClick={handleGetInsights} disabled={isLoadingSummary}>
            {isLoadingSummary && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Get AI Summary
          </Button>
          {isLoadingSummary && !aiSummary && (
            <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
            </div>
          )}
          {aiSummary && (
            <div className="mt-6 p-4 border border-primary/30 rounded-md bg-background shadow-sm">
              <h4 className="font-semibold text-lg mb-2 text-primary">AI Summary:</h4>
              <p className="text-sm whitespace-pre-line">{aiSummary.summary}</p>
            </div>
          )}
        </CardContent>
      </Card>


      {/* Common Form Errors */}
      <Card className="shadow-lg">
        <CardHeader>
            <CardTitle className="font-headline">Focus Areas: Common Form Errors</CardTitle>
            <CardDescription>Based on your logged exercises, here are areas to improve.</CardDescription>
        </CardHeader>
        <CardContent>
            {MOCK_PROGRESS_DATA.commonFormErrors.length > 0 ? (
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {MOCK_PROGRESS_DATA.commonFormErrors.map((error, index) => (
                        <li key={index}>{error}</li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground">No specific form errors logged recently. Great job!</p>
            )}
        </CardContent>
        <CardFooter>
            <Button variant="link" className="text-primary p-0">View exercises addressing these errors</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
