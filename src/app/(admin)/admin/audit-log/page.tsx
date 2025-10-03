"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AuditLogEntry, AuditActionType } from "@/types";
import { History, ShieldCheck, UserCircle2, Search } from "lucide-react";
import { format } from 'date-fns';
import { Label } from "@/components/ui/label";

const ALL_ACTION_TYPES: AuditActionType[] = [
  'USER_LOGIN_SUCCESS',
  'USER_LOGIN_FAILURE',
  'USER_SIGNUP_REQUEST',
  'USER_PHASE_UPDATED',
  'ADMIN_USER_STATUS_UPDATED',
  'ADMIN_USER_ROLE_UPDATED',
  'ADMIN_USER_DELETED',
  'AI_PLAN_GENERATED',
  'AI_ASSESSMENT_GENERATED',
  'DATA_EXPORTED_BY_ADMIN'
];

// Mock Data
const MOCK_AUDIT_LOGS: AuditLogEntry[] = [
  { id: "log1", userId: "user_alex_j", userEmail: "alex.j@example.com", actionType: "USER_PHASE_UPDATED", timestamp: new Date(2024, 6, 22, 14, 30), details: { updateType: "initial_assessment_acceptance", previousPhase: "None", newPhase: "early rehabilitation" } },
  { id: "log2", userId: "admin_user_id_placeholder", userEmail: "admin@example.com", actionType: "ADMIN_USER_STATUS_UPDATED", timestamp: new Date(2024, 6, 22, 11, 5), details: { targetUserId: "req5", targetUserEmail: "edward@example.com", newStatus: "approved" } },
  { id: "log3", userId: "user_alex_j", userEmail: "alex.j@example.com", actionType: "AI_ASSESSMENT_GENERATED", timestamp: new Date(2024, 6, 22, 14, 25), details: { assessmentType: "initial" } },
  { id: "log4", userEmail: "new.user@example.com", userId: 'new.user@example.com', actionType: "USER_SIGNUP_REQUEST", timestamp: new Date(2024, 6, 22, 9, 0), details: { displayName: "New User" } },
  { id: "log5", userId: "admin_user_id_placeholder", userEmail: "admin@example.com", actionType: "ADMIN_USER_ROLE_UPDATED", timestamp: new Date(2024, 6, 21, 18, 0), details: { targetUserId: "req3", previousRoles: ["User"], newRoles: ["User", "Audit"] } },
  { id: "log6", userId: "user_alex_j", userEmail: "alex.j@example.com", actionType: "USER_LOGIN_SUCCESS", timestamp: new Date(2024, 6, 22, 14, 20), details: { loginMethod: "email_password" } },
];


export default function AuditLogPage() {
    const [logs] = useState<AuditLogEntry[]>(MOCK_AUDIT_LOGS.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    const [userFilter, setUserFilter] = useState("");
    const [actionFilter, setActionFilter] = useState<AuditActionType | "all">("all");

    const filteredLogs = useMemo(() => {
        return logs.filter(log => {
            const userMatch = userFilter ? (log.userEmail?.toLowerCase().includes(userFilter.toLowerCase()) || log.userId.toLowerCase().includes(userFilter.toLowerCase())) : true;
            const actionMatch = actionFilter !== "all" ? log.actionType === actionFilter : true;
            return userMatch && actionMatch;
        });
    }, [logs, userFilter, actionFilter]);

    const getActionBadgeVariant = (action: AuditActionType) => {
        if (action.startsWith('ADMIN_')) return 'default';
        if (action.startsWith('AI_')) return 'secondary';
        if (action.includes('FAILURE') || action.includes('DENIED') || action.includes('DELETED')) return 'destructive';
        return 'outline';
    };

    return (
        <div className="container mx-auto py-8">
            <Card className="shadow-xl">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl flex items-center gap-2">
                        <History className="text-primary"/> Audit Trail
                    </CardTitle>
                    <CardDescription>
                        A chronological record of events and actions within the application.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4 mb-6 p-4 border rounded-lg bg-muted/50">
                        <div className="flex-1">
                            <Label htmlFor="user-filter">Filter by User (ID or Email)</Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <Input
                                    id="user-filter"
                                    placeholder="e.g., alex.j@example.com"
                                    value={userFilter}
                                    onChange={(e) => setUserFilter(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="flex-1">
                             <Label htmlFor="action-filter">Filter by Action Type</Label>
                             <Select value={actionFilter} onValueChange={(value) => setActionFilter(value as any)}>
                                <SelectTrigger id="action-filter">
                                    <SelectValue placeholder="Select action type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Actions</SelectItem>
                                    {ALL_ACTION_TYPES.map(type => (
                                        <SelectItem key={type} value={type}>{type}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                     {filteredLogs.length === 0 ? (
                        <p className="text-muted-foreground text-center py-8">No audit logs match the current filters.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Timestamp</TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Details</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredLogs.map((log) => (
                                        <TableRow key={log.id}>
                                            <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                                                {format(new Date(log.timestamp), "yyyy-MM-dd HH:mm:ss")}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-foreground">{log.userEmail || "N/A"}</span>
                                                    <span className="text-xs text-muted-foreground">{log.userId}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={getActionBadgeVariant(log.actionType)}>{log.actionType}</Badge>
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground max-w-sm">
                                                <pre className="whitespace-pre-wrap font-code">{JSON.stringify(log.details, null, 2)}</pre>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
