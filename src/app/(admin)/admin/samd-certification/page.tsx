
"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { SaMDCertificationTask, TaskStatus } from "@/types";
import { ClipboardCheck, CalendarDays, Edit, PlusCircle, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { format } from "date-fns";

const MOCK_TEAM = [
    { id: 'dr_chen', name: 'Dr. Chen Wei', avatarUrl: 'https://placehold.co/40x40.png' },
    { id: 'dr_reed', name: 'Dr. Evelyn Reed', avatarUrl: 'https://placehold.co/40x40.png' },
    { id: 'dev_team', name: 'Dev Team', avatarUrl: 'https://placehold.co/40x40.png' },
    { id: 'pilot_team', name: 'Pilot Team', avatarUrl: 'https://placehold.co/40x40.png' },
];

const MOCK_TASKS: SaMDCertificationTask[] = [
    { id: 'task1', title: "HSA Application Drafting", description: "Compile and write the initial SaMD application submission for the Health Sciences Authority (HSA).", status: 'in-progress', deadline: new Date(2024, 8, 15), assigned: [MOCK_TEAM[0]], progress: 60 },
    { id: 'task2', title: "Clinical Evaluation Plan", description: "Define the protocol and endpoints for the clinical evaluation to demonstrate safety and effectiveness.", status: 'completed', deadline: new Date(2024, 7, 30), assigned: [MOCK_TEAM[1]], progress: 100 },
    { id: 'task3', title: "Audit Logging Completion", description: "Ensure all required events are logged in an immutable, auditable format as per compliance requirements.", status: 'in-progress', deadline: new Date(2024, 9, 1), assigned: [MOCK_TEAM[2]], progress: 85 },
    { id: 'task4', title: "Hospital Pilot Progress (NUH)", description: "Oversee the ongoing pilot study at National University Hospital, tracking metrics and gathering feedback.", status: 'at-risk', deadline: new Date(2024, 9, 20), assigned: [MOCK_TEAM[3], MOCK_TEAM[0]], progress: 40 },
    { id: 'task5', title: "HSA Review Status", description: "Track the status of the application once submitted to the HSA, responding to any queries.", status: 'not-started', deadline: new Date(2024, 10, 15), assigned: [MOCK_TEAM[0]], progress: 0 },
];

export default function SaMDCertificationPage() {
    const [tasks, setTasks] = useState<SaMDCertificationTask[]>(MOCK_TASKS);
    
    const getStatusConfig = (status: TaskStatus): { variant: "default" | "secondary" | "outline" | "destructive", icon: React.ReactNode, textClass: string } => {
        switch (status) {
            case 'completed':
                return { variant: 'default', icon: <CheckCircle2 className="h-4 w-4" />, textClass: 'text-primary-foreground' };
            case 'in-progress':
                return { variant: 'secondary', icon: <Loader2 className="h-4 w-4 animate-spin" />, textClass: 'text-secondary-foreground' };
            case 'at-risk':
                return { variant: 'destructive', icon: <XCircle className="h-4 w-4" />, textClass: 'text-destructive-foreground' };
            case 'not-started':
            default:
                return { variant: 'outline', icon: null, textClass: 'text-muted-foreground' };
        }
    };

    return (
        <div className="container mx-auto py-8 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                    <ClipboardCheck className="h-8 w-8 text-primary" />
                    <h1 className="text-3xl font-bold font-headline text-foreground">SaMD Certification Tracker</h1>
                </div>
                <Button disabled>
                    <PlusCircle className="mr-2 h-5 w-5" /> Add New Task
                </Button>
            </div>

            <Card className="shadow-xl">
                <CardHeader>
                    <CardTitle>Certification Milestones</CardTitle>
                    <CardDescription>A board to track all tasks and milestones required for SaMD (Software as a Medical Device) certification.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {tasks.map(task => {
                        const statusConfig = getStatusConfig(task.status);
                        return (
                            <Card key={task.id} className="shadow-md hover:shadow-lg transition-shadow">
                                <CardHeader>
                                    <div className="flex justify-between items-start gap-4">
                                        <CardTitle className="font-headline text-lg">{task.title}</CardTitle>
                                        <Badge variant={statusConfig.variant} className="flex items-center gap-1.5">
                                            {statusConfig.icon}
                                            <span className="capitalize">{task.status.replace('-', ' ')}</span>
                                        </Badge>
                                    </div>
                                    <CardDescription className="text-sm">{task.description}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="mb-4">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-xs font-medium text-muted-foreground">Progress</span>
                                            <span className={`text-xs font-bold ${statusConfig.textClass}`}>{task.progress}%</span>
                                        </div>
                                        <Progress value={task.progress} className="h-2" />
                                    </div>
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-sm">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <CalendarDays className="h-4 w-4" />
                                            <span>Deadline: {format(task.deadline, 'MMM dd, yyyy')}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-muted-foreground">Assigned:</span>
                                            <div className="flex -space-x-2">
                                                <TooltipProvider>
                                                    {task.assigned.map(member => (
                                                        <Tooltip key={member.id}>
                                                            <TooltipTrigger asChild>
                                                                <Avatar className="h-7 w-7 border-2 border-background">
                                                                    <AvatarImage src={member.avatarUrl} alt={member.name} data-ai-hint="person face" />
                                                                    <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                                                </Avatar>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>{member.name}</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    ))}
                                                </TooltipProvider>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter className="border-t pt-4">
                                    <Button variant="outline" size="sm" className="w-full sm:w-auto" disabled>
                                        <Edit className="mr-2 h-4 w-4"/> View & Edit Task
                                    </Button>
                                </CardFooter>
                            </Card>
                        )
                    })}
                </CardContent>
            </Card>
        </div>
    );
}
