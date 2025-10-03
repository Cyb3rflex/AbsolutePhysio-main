
"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { PilotProject, CostEffectivenessReport } from "@/types";
import { TestTube2, PlusCircle, FileText, Loader2, FileDown, TrendingUp, DollarSign, HeartPulse } from "lucide-react";
import { format } from "date-fns";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";


const MOCK_PILOT_PROJECTS: PilotProject[] = [
    { id: "pilot1", name: "Knee Rehab Protocol vs. Standard Care", status: "completed", startDate: new Date("2024-04-01"), endDate: new Date("2024-06-30"), groupA_protocol: "AI-driven dynamic plan", groupB_protocol: "Standard weekly plan", participants: 50 },
    { id: "pilot2", name: "Shoulder Impingement - Early vs. Late Intervention", status: "active", startDate: new Date("2024-07-01"), endDate: new Date("2024-09-30"), groupA_protocol: "Immediate AI intervention", groupB_protocol: "Intervention after 2 weeks", participants: 75 },
    { id: "pilot3", name: "Low Back Pain - Gamified vs. Traditional Exercises", status: "pending", startDate: new Date("2024-08-01"), endDate: new Date("2024-10-31"), groupA_protocol: "Milestone-based gamification", groupB_protocol: "Standard exercise list", participants: 100 },
];

const MOCK_REPORT_DATA: CostEffectivenessReport = {
    projectId: "pilot1",
    generatedDate: new Date(),
    summary: {
      objective: "To compare the cost-effectiveness of an AI-driven dynamic physiotherapy protocol (Group A) against a standard weekly plan (Group B) for patients with knee osteoarthritis.",
      outcome: "Group A demonstrated a 15% faster recovery time and a 20% higher adherence rate, resulting in lower overall healthcare resource utilization.",
      recommendation: "Recommend scaling the AI-driven protocol as the new standard of care for knee osteoarthritis rehabilitation.",
    },
    costAnalysis: {
        groupA_avgCost: 450, // in SGD
        groupB_avgCost: 620, // in SGD
        notes: "Costs include estimated clinician time, app subscription, and patient-reported external costs. Group A shows a 27.4% cost reduction per patient.",
    },
    outcomeAnalysis: {
        chartData: [
            { name: "Avg. Recovery Time (Days)", "AI Protocol (A)": 45, "Standard Care (B)": 53 },
            { name: "Adherence Rate (%)", "AI Protocol (A)": 88, "Standard Care (B)": 68 },
            { name: "Pain Reduction (VAS %)", "AI Protocol (A)": 65, "Standard Care (B)": 50 },
        ],
        notes: "AI Protocol (Group A) outperformed Standard Care (Group B) across all primary outcome measures, including recovery time, adherence, and patient-reported pain reduction.",
    }
};

export default function PilotProjectsPage() {
    const { toast } = useToast();
    const [projects, setProjects] = useState<PilotProject[]>(MOCK_PILOT_PROJECTS);
    const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
    const [selectedReport, setSelectedReport] = useState<CostEffectivenessReport | null>(null);

    const handleCreateProject = () => {
        // Mock creation
        toast({
            title: "Project Creation Simulated",
            description: "In a real application, this would create a new pilot project entry in the database.",
        });
    };
    
    const handleViewReport = (project: PilotProject) => {
        if (project.status === 'completed') {
            setSelectedReport(MOCK_REPORT_DATA); // Use mock data for any completed project
            setIsReportDialogOpen(true);
        } else {
            toast({
                title: "Report Not Available",
                description: "Cost-effectiveness reports can only be generated for completed projects.",
                variant: "default",
            });
        }
    };

    return (
        <div className="container mx-auto py-8 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                    <TestTube2 className="h-8 w-8 text-primary" />
                    <h1 className="text-3xl font-bold font-headline text-foreground">A/B Testing & Pilot Projects</h1>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button><PlusCircle className="mr-2"/> Create New Pilot Project</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="font-headline text-xl">Create New Pilot Project</DialogTitle>
                            <DialogDescription>Define the parameters for your A/B test. (This is a UI demonstration).</DialogDescription>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                            <div>
                                <Label htmlFor="projectName">Project Name</Label>
                                <Input id="projectName" placeholder="e.g., Knee Rehab Protocol vs. Standard Care" />
                            </div>
                            <div>
                                <Label htmlFor="groupA">Group A Protocol Description</Label>
                                <Textarea id="groupA" placeholder="Describe the intervention for Group A. e.g., AI-driven dynamic plan" />
                            </div>
                            <div>
                                <Label htmlFor="groupB">Group B Protocol Description</Label>
                                <Textarea id="groupB" placeholder="Describe the intervention for Group B. e.g., Standard weekly plan" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline">Cancel</Button>
                            <Button onClick={handleCreateProject}>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin"/> Save Project (Simulated)
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card className="shadow-xl">
                <CardHeader>
                    <CardTitle>Active & Pending Projects</CardTitle>
                    <CardDescription>Monitor ongoing and planned clinical pilots.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Project Name</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Participants</TableHead>
                                <TableHead>Start Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {projects.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell className="font-medium">{p.name}</TableCell>
                                    <TableCell><Badge variant={p.status === 'active' ? 'secondary' : 'outline'} className="capitalize">{p.status}</Badge></TableCell>
                                    <TableCell>{p.participants}</TableCell>
                                    <TableCell>{format(p.startDate, "MMM dd, yyyy")}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm" onClick={() => handleViewReport(p)}>
                                            <FileText className="mr-2 h-4 w-4"/> View {p.status === 'completed' ? 'Report' : 'Details'}
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {selectedReport && (
                <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
                    <DialogContent className="max-w-4xl">
                        <DialogHeader>
                            <DialogTitle className="font-headline text-2xl flex items-center gap-2">
                                <FileText className="text-primary"/> Cost-Effectiveness Report
                            </DialogTitle>
                            <DialogDescription>
                                Project: {projects.find(p => p.id === selectedReport.projectId)?.name} <br/>
                                This report is generated based on simulated data and aligned with Singapore MOH templates.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-4 max-h-[70vh] overflow-y-auto pr-4 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Executive Summary</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-2 text-sm">
                                    <p><span className="font-semibold">Objective:</span> {selectedReport.summary.objective}</p>
                                    <p><span className="font-semibold">Outcome:</span> {selectedReport.summary.outcome}</p>
                                    <p className="text-primary font-bold"><span className="font-semibold">Recommendation:</span> {selectedReport.summary.recommendation}</p>
                                </CardContent>
                            </Card>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2"><DollarSign/> Cost Analysis</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2 text-sm">
                                       <div className="flex justify-around text-center">
                                            <div>
                                                <p className="text-2xl font-bold text-primary">${selectedReport.costAnalysis.groupA_avgCost}</p>
                                                <p className="text-xs text-muted-foreground">Avg. Cost (AI Protocol)</p>
                                            </div>
                                             <div>
                                                <p className="text-2xl font-bold">${selectedReport.costAnalysis.groupB_avgCost}</p>
                                                <p className="text-xs text-muted-foreground">Avg. Cost (Standard Care)</p>
                                            </div>
                                       </div>
                                       <p className="text-xs italic pt-4 text-muted-foreground">{selectedReport.costAnalysis.notes}</p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2"><HeartPulse/> Clinical Outcome Analysis</CardTitle>
                                    </CardHeader>
                                    <CardContent className="h-[200px] w-full">
                                        <ResponsiveContainer>
                                            <BarChart data={selectedReport.outcomeAnalysis.chartData} layout="vertical" margin={{ left: 30 }}>
                                                <XAxis type="number" hide />
                                                <YAxis type="category" dataKey="name" width={120} fontSize={12} axisLine={false} tickLine={false}/>
                                                <Tooltip cursor={{fill: 'hsl(var(--muted))'}}/>
                                                <Legend wrapperStyle={{fontSize: "12px"}}/>
                                                <Bar dataKey="AI Protocol (A)" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={15}/>
                                                <Bar dataKey="Standard Care (B)" fill="hsl(var(--secondary))" radius={[0, 4, 4, 0]} barSize={15} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsReportDialogOpen(false)}>Close</Button>
                            <Button><FileDown className="mr-2"/> Download PDF</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}
