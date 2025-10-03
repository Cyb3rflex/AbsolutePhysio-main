"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, MessageSquare, BarChart3, PieChart, Info, ShieldCheck, History, FilePieChart, UserRoundCheck } from "lucide-react";
import Link from "next/link";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

export default function AdminDashboardPage() {
  const [isStatsDialogOpen, setIsStatsDialogOpen] = useState(false);

  // Mock data for dashboard summary
  const summaryStats = {
    pendingUsers: 5,
    unreadFeedback: 12,
    totalUsers: 150,
  };

  // Mock data for user recovery stage statistics
  const userStageStatsData = [
    { name: 'Early Rehab', value: 30, fill: 'hsl(var(--chart-1))' },
    { name: 'Mid-Stage Rehab', value: 50, fill: 'hsl(var(--chart-2))' },
    { name: 'Late-Stage Rehab', value: 40, fill: 'hsl(var(--chart-3))' },
    { name: 'Maintenance', value: 20, fill: 'hsl(var(--chart-4))' },
    { name: 'Unspecified', value: 10, fill: 'hsl(var(--muted-foreground))' },
  ];


  return (
    <div className="container mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of your application.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-headline">
              <Users className="text-primary" /> Pending Users
            </CardTitle>
            <CardDescription>New users awaiting approval.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{summaryStats.pendingUsers}</p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full">
              <Link href="/admin/user-management">Manage Users</Link>
            </Button>
          </CardFooter>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-headline">
              <MessageSquare className="text-accent" /> Unread Feedback
            </CardTitle>
            <CardDescription>Feedback items needing review.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{summaryStats.unreadFeedback}</p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full">
              <Link href="/admin/feedback">View Feedback</Link>
            </Button>
          </CardFooter>
        </Card>

        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-headline">
              <BarChart3 className="text-primary" /> Total Users
            </CardTitle>
            <CardDescription>Current number of registered users.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{summaryStats.totalUsers}</p>
          </CardContent>
           <CardFooter>
            <Dialog open={isStatsDialogOpen} onOpenChange={setIsStatsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full">View User Stats</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="font-headline text-xl flex items-center gap-2"><PieChart className="text-primary"/> User Recovery Stages</DialogTitle>
                  <DialogDescription>
                    Breakdown of users by their current recovery stage. (Mock Data)
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  {userStageStatsData.length > 0 ? (
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPieChart>
                          <Pie
                            data={userStageStatsData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            dataKey="value"
                            nameKey="name"
                            label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                          >
                            {userStageStatsData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value, name) => [`${value} users`, name]}/>
                          <Legend />
                        </RechartsPieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center">No stage data available.</p>
                  )}
                  <div className="mt-6 space-y-2">
                    <p className="text-sm font-semibold text-foreground">Summary:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      {userStageStatsData.map(stat => (
                        <li key={stat.name} className="flex items-center gap-2">
                           <span className="inline-block h-3 w-3 rounded-full" style={{backgroundColor: stat.fill}}></span>
                           {stat.name}: <span className="font-medium text-foreground">{stat.value} users</span>
                        </li>
                      ))}
                       <li className="flex items-center gap-2 pt-2 border-t mt-2">
                           <Info className="inline-block h-3 w-3 text-primary"/>
                           Total Users: <span className="font-medium text-foreground">{summaryStats.totalUsers}</span>
                        </li>
                    </ul>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsStatsDialogOpen(false)}>Close</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardFooter>
        </Card>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2"><ShieldCheck className="text-primary"/> Compliance &amp; Oversight</CardTitle>
            <CardDescription>Tools for monitoring compliance, clinical progress, and generating reports. (UI Placeholder)</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="secondary" asChild size="lg">
                <Link href="/admin/audit-log" className="justify-start gap-3">
                    <History className="text-primary"/> View Audit Trail
                </Link>
            </Button>
            <Button variant="secondary" asChild size="lg" disabled>
                 <a href="#" className="justify-start gap-3">
                    <UserRoundCheck className="text-accent"/> User Consent Status
                </a>
            </Button>
            <Button variant="secondary" asChild size="lg" disabled>
                 <a href="#" className="justify-start gap-3">
                    <FilePieChart className="text-accent"/> SaMD Reporting
                </a>
            </Button>
            <Button variant="destructive" size="lg" disabled className="justify-start gap-3">
                <Info/> Review Flagged Users
            </Button>
        </CardContent>
         <CardFooter>
            <p className="text-xs text-muted-foreground">These features require backend logic for full functionality.</p>
        </CardFooter>
      </Card>
    </div>
  );
}
