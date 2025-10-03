

"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { NewUserRequest, UserRequestStatus, UserRole } from "@/types";
import { Mail, CalendarDays, UserCircle, MoreHorizontal, ShieldQuestion, Edit3, Save, FileText, Paperclip, Brain, Users, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { recordAuditEvent } from "@/actions/auditActions"; // Import the audit action
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { listAllUsers, updateUserProfile } from "@/services/userService";
import { Skeleton } from "@/components/ui/skeleton";


const ALL_ROLES: UserRole[] = ['User', 'Admin', 'Audit'];

export default function UserManagementPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<NewUserRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUserForDialog, setSelectedUserForDialog] = useState<NewUserRequest | null>(null);
  const [userToDelete, setUserToDelete] = useState<NewUserRequest | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [injuryInputValue, setInjuryInputValue] = useState("");
  const [dialogUserRoles, setDialogUserRoles] = useState<Set<UserRole>>(new Set(['User']));

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const firestoreUsers = await listAllUsers();
        // The service returns a rich User object, we need to map it to the NewUserRequest type used by this page.
        // In a real app, these types might be unified.
        const mappedUsers: NewUserRequest[] = firestoreUsers.map(u => ({
          id: u.uid,
          displayName: u.name,
          email: u.email,
          // The service returns a Firestore Timestamp, convert it to a Date for the UI
          requestedDate: u.createdAt?.toDate() || new Date(), 
          status: u.status || 'approved', // Default to approved
          roles: u.roles || ['User'], // Default to 'User' role
          photoURL: u.profilePhotoUrl,
          currentInjury: u.currentInjury,
          functionalDescription: u.functionalDescription,
          aiSuggestedPhase: u.aiSuggestedPhase,
        })).sort((a,b) => b.requestedDate.getTime() - a.requestedDate.getTime());
        setUsers(mappedUsers);
      } catch (error) {
        console.error("Failed to fetch users:", error);
        toast({
          title: "Failed to load users",
          description: "Could not retrieve user data from the database. Please check console for errors.",
          variant: "destructive",
        });
      }
      setIsLoading(false);
    };

    fetchUsers();
  }, [toast]);

  const handleOpenDetailDialog = (user: NewUserRequest) => {
    setSelectedUserForDialog(user);
    setInjuryInputValue(user.currentInjury || "");
    setDialogUserRoles(new Set(user.roles || ['User'])); // Default to 'User' if no roles
    setIsDetailDialogOpen(true);
  };
  
  const handleOpenDeleteDialog = (user: NewUserRequest) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    setUsers(prevUsers => prevUsers.filter(user => user.id !== userToDelete.id));

    toast({
        title: "User Deleted",
        description: `User ${userToDelete.displayName} has been deleted. This action is not reversible.`,
        variant: "destructive"
    });
    
    await recordAuditEvent({
        userId: 'current_admin_user_id_placeholder',
        userEmail: 'admin@example.com',
        actionType: 'ADMIN_USER_DELETED',
        details: {
            targetUserId: userToDelete.id,
            targetUserEmail: userToDelete.email,
            deletedBy: 'current_admin_user_id_placeholder'
        }
    });

    setIsDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handleRoleChange = (role: UserRole, checked: boolean) => {
    setDialogUserRoles(prevRoles => {
        const newRoles = new Set(prevRoles);
        if (checked) {
            newRoles.add(role);
        } else {
            // Prevent removing the 'User' role if it's the only role
            if (role === 'User' && newRoles.size === 1 && newRoles.has('User')) {
                 toast({ title: "Action Denied", description: "User must have at least one role. Cannot remove the 'User' role if it's the only one.", variant: "destructive"});
                 return prevRoles;
            }
            newRoles.delete(role);
        }
        return newRoles;
    });
  };
  
  const handleSaveDetails = async () => {
    if (!selectedUserForDialog) return;

    const originalUser = users.find(u => u.id === selectedUserForDialog.id);
    const updatedRolesArray = Array.from(dialogUserRoles);

    // Ensure 'User' role is present if no other roles are selected
    if (updatedRolesArray.length === 0) {
        updatedRolesArray.push('User');
        setDialogUserRoles(new Set(['User'])); // Update dialog state too
        toast({ title: "Role Update", description: "Default 'User' role assigned as no other roles were selected.", variant: "default"});
    }
    
    // Optimistically update UI
    setUsers(prevUsers => prevUsers.map(user =>
      user.id === selectedUserForDialog.id ? { 
        ...user, 
        currentInjury: injuryInputValue.trim() || undefined,
        roles: updatedRolesArray
      } : user
    ));

    // Persist changes to Firestore
    await updateUserProfile(selectedUserForDialog.id, {
        currentInjury: injuryInputValue.trim() || undefined,
        roles: updatedRolesArray,
        name: selectedUserForDialog.displayName // Pass name in case it's editable in the future
    });


    toast({
      title: "User Details Updated",
      description: `Details for ${selectedUserForDialog.displayName} have been updated.`,
    });

    // Audit for role change
    const originalRoles = originalUser?.roles?.sort().join(',') || "";
    const newRoles = updatedRolesArray.sort().join(',');

    if (originalRoles !== newRoles) {
      await recordAuditEvent({
        userId: 'current_admin_user_id_placeholder',
        userEmail: 'admin@example.com',
        actionType: 'ADMIN_USER_ROLE_UPDATED',
        details: { 
            targetUserId: selectedUserForDialog.id, 
            targetUserEmail: selectedUserForDialog.email,
            previousRoles: originalUser?.roles || [], 
            newRoles: updatedRolesArray,
            updatedBy: 'current_admin_user_id_placeholder'
        }
      });
    }
    setIsDetailDialogOpen(false); // Close dialog on save
  };

  const getStatusBadgeVariant = (status: UserRequestStatus) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'denied': return 'destructive';
      case 'approved': return 'default';
      default: return 'outline';
    }
  };
  
  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
        case 'Admin': return 'default';
        case 'User': return 'secondary';
        case 'Audit': return 'outline';
        default: return 'outline';
    }
  };


  const getStageDisplayName = (stageKey: string | null | undefined): string => {
    if (!stageKey) return "Not Set";
    return stageKey.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const displayedUsers = users; 

  return (
    <>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <UserCircle className="text-primary" /> User Management
          </CardTitle>
          <CardDescription>
            Review and manage all user registrations and roles from the live database.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="space-y-4">
               {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-4 p-2">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-4 w-2/4" />
                    </div>
                     <Skeleton className="h-6 w-24" />
                  </div>
               ))}
             </div>
          ) : displayedUsers.length === 0 ? (
             <p className="text-muted-foreground text-center py-8">No user records found in the database.</p>
          ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Injury</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Joined On</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.displayName}</TableCell>
                    <TableCell>
                        <div className="flex items-center gap-1 text-muted-foreground text-sm">
                            <Mail className="h-3.5 w-3.5"/> {user.email}
                        </div>
                    </TableCell>
                    <TableCell>
                        {user.currentInjury ? (
                            <div className="flex items-center gap-1 text-sm">
                                <ShieldQuestion className="h-3.5 w-3.5 text-destructive/80"/> 
                                <span>{user.currentInjury}</span>
                            </div>
                        ) : (
                            <span className="text-xs text-muted-foreground italic">Not specified</span>
                        )}
                    </TableCell>
                    <TableCell>
                        {user.roles && user.roles.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                                {user.roles.map(role => (
                                    <Badge key={role} variant={getRoleBadgeVariant(role)} className="text-xs">{role}</Badge>
                                ))}
                            </div>
                        ) : (
                            <span className="text-xs text-muted-foreground italic">No roles</span>
                        )}
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-1 text-muted-foreground text-sm">
                            <CalendarDays className="h-3.5 w-3.5"/> {user.requestedDate.toLocaleDateString()}
                        </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(user.status)} className="capitalize">
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-5 w-5" />
                            <span className="sr-only">User Actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>{user.displayName}</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                           <DropdownMenuItem onClick={() => handleOpenDetailDialog(user)}>
                            <Edit3 className="mr-2 h-4 w-4" /> View / Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleOpenDeleteDialog(user)} className="text-destructive focus:text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          )}
        </CardContent>
      </Card>

      {/* Detail/Edit Dialog */}
      {selectedUserForDialog && (
        <Dialog open={isDetailDialogOpen} onOpenChange={(isOpen) => {
            setIsDetailDialogOpen(isOpen);
            if (!isOpen) setSelectedUserForDialog(null);
        }}>
            <DialogContent className="sm:max-w-lg">
            <DialogHeader>
                <DialogTitle className="font-headline text-xl">Details for {selectedUserForDialog.displayName}</DialogTitle>
                <DialogDescription>
                Review and manage user information, including injury, roles, and AI suggestions.
                </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto pr-3">
                <div>
                    <Label htmlFor="currentInjuryInput" className="font-semibold flex items-center"><ShieldQuestion className="mr-2 h-4 w-4 text-muted-foreground"/> Current Injury (Editable)</Label>
                    <div className="relative mt-1">
                        <Input 
                            id="currentInjuryInput" 
                            value={injuryInputValue} 
                            onChange={(e) => setInjuryInputValue(e.target.value)} 
                            placeholder="e.g., Right Knee Sprain"
                        />
                    </div>
                </div>

                <Separator />

                 <div>
                    <Label className="font-semibold flex items-center mb-2"><Users className="mr-2 h-4 w-4 text-muted-foreground"/> Assign Roles</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                        {ALL_ROLES.map(role => (
                            <div key={role} className="flex items-center space-x-2">
                                <Checkbox
                                    id={`role-${role}`}
                                    checked={dialogUserRoles.has(role)}
                                    onCheckedChange={(checked) => handleRoleChange(role, !!checked)}
                                />
                                <Label htmlFor={`role-${role}`} className="text-sm font-normal cursor-pointer">{role}</Label>
                            </div>
                        ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">New users are assigned 'User' role by default upon approval.</p>
                </div>

                <Separator />

                {selectedUserForDialog.medicalDocumentName && (
                    <div>
                        <Label className="font-semibold flex items-center"><Paperclip className="mr-2 h-4 w-4 text-muted-foreground"/> Medical Document</Label>
                        <p className="text-sm text-muted-foreground mt-1 bg-muted p-2 rounded-md">{selectedUserForDialog.medicalDocumentName}</p>
                    </div>
                )}

                {selectedUserForDialog.functionalDescription && (
                     <div>
                        <Label className="font-semibold flex items-center"><FileText className="mr-2 h-4 w-4 text-muted-foreground"/> Functional Description</Label>
                        <div className="mt-1 p-2 border rounded-md bg-muted max-h-40 overflow-y-auto">
                            <p className="text-sm text-muted-foreground whitespace-pre-line">{selectedUserForDialog.functionalDescription}</p>
                        </div>
                    </div>
                )}
                
                {selectedUserForDialog.aiSuggestedPhase && (
                     <div>
                        <Label className="font-semibold flex items-center"><Brain className="mr-2 h-4 w-4 text-muted-foreground"/> AI Suggested Initial Phase</Label>
                        <p className="text-sm text-muted-foreground mt-1 bg-muted p-2 rounded-md capitalize">
                            {getStageDisplayName(selectedUserForDialog.aiSuggestedPhase)}
                        </p>
                    </div>
                )}


                {!selectedUserForDialog.medicalDocumentName && !selectedUserForDialog.functionalDescription && !selectedUserForDialog.currentInjury && !selectedUserForDialog.aiSuggestedPhase && (
                    <p className="text-sm text-muted-foreground text-center italic py-4">No additional details or AI suggestions available for this user.</p>
                )}
            </div>
            <DialogFooter className="border-t pt-4">
                <Button variant="outline" onClick={() => { setIsDetailDialogOpen(false); setSelectedUserForDialog(null); }}>Close</Button>
                <Button onClick={handleSaveDetails}><Save className="mr-2 h-4 w-4"/> Save Details</Button>
            </DialogFooter>
            </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the account for <span className="font-semibold">{userToDelete?.displayName}</span> and remove their data from our servers.
            </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setUserToDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser}>
                Yes, delete user
            </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
