
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { FeedbackEntry, FeedbackType } from "@/types";
import { MessageSquare, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const MOCK_FEEDBACK: FeedbackEntry[] = [
  { id: "fb1", userId: "user1", userName: "Alex J.", userEmail: "alex@example.com", submissionDate: new Date(2024, 6, 20, 10, 30), feedbackType: "bug", message: "The exercise video for 'Quad Sets' isn't loading on the detail page. When I click play, it just shows a spinner indefinitely. Tried on Chrome and Firefox.", isRead: false, pageContext: "Exercise Detail Page" },
  { id: "fb2", userId: "user2", userName: "Sarah K.", userEmail: "sarah@example.com", submissionDate: new Date(2024, 6, 19, 14,0), feedbackType: "feature", message: "It would be great to have a way to track pain levels over time as a graph. Maybe on the progress page? Also, could we add custom notes to exercise completion?", isRead: true, pageContext: "Progress Page" },
  { id: "fb5", userId: "user5", userName: "Casey L.", userEmail: "casey@example.com", submissionDate: new Date(2024, 6, 22, 9,0), feedbackType: "bug", message: "The 'Log Symptoms' page crashes the app if I type more than 500 characters in the description box. It happens every time.", isRead: false, pageContext: "Log Symptoms Page" },
  { id: "fb6", userId: "user6", userName: "Jordan P.", userEmail: "jordan@example.com", submissionDate: new Date(2024, 6, 21, 16,30), feedbackType: "feature", message: "Could we have an option to export our exercise plan as a PDF? Would be useful for offline reference or sharing with a physical therapist.", isRead: false, pageContext: "My Plan Page" },
];

export default function FeedbackPage() {
  const { toast } = useToast();
  const [feedbackItems, setFeedbackItems] = useState<FeedbackEntry[]>(MOCK_FEEDBACK);
  const [selectedFeedbackForDialog, setSelectedFeedbackForDialog] = useState<FeedbackEntry | null>(null);
  const [isDialogMessageOpen, setIsDialogMessageOpen] = useState(false);

  const toggleReadStatus = (feedbackId: string) => {
    setFeedbackItems(prevItems =>
      prevItems.map(item =>
        item.id === feedbackId ? { ...item, isRead: !item.isRead } : item
      )
    );
    const item = feedbackItems.find(f => f.id === feedbackId);
    if (item) {
        toast({
            title: `Feedback ${item.isRead ? 'marked as unread' : 'marked as read'}`,
        });
    }
  };

  const openMessageDialog = (item: FeedbackEntry) => {
    setSelectedFeedbackForDialog(item);
    setIsDialogMessageOpen(true);
  };

  const getFeedbackTypeBadgeVariant = (type: FeedbackType) => {
    switch (type) {
      case 'bug': return 'destructive';
      case 'feature': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <div className="container mx-auto py-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <MessageSquare className="text-primary" /> User Feedback & Requests
          </CardTitle>
          <CardDescription>
            Review and manage bug reports and feature requests submitted by users.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {feedbackItems.length === 0 ? (
             <p className="text-muted-foreground text-center py-8">No feedback submissions yet.</p>
          ) : (
            <div className="overflow-x-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead className="w-12">Status</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Context</TableHead>
                    <TableHead className="text-right">Submitted</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {feedbackItems.map((item) => (
                    <TableRow key={item.id} className={`${!item.isRead ? 'bg-primary/5 font-semibold' : ''}`}>
                        <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => toggleReadStatus(item.id)} title={item.isRead ? "Mark as Unread" : "Mark as Read"}>
                            {item.isRead ? <EyeOff className="h-5 w-5 text-muted-foreground" /> : <Eye className="h-5 w-5 text-primary" />}
                        </Button>
                        </TableCell>
                        <TableCell>
                            <div className="flex flex-col">
                                <span className={!item.isRead ? 'text-foreground' : 'text-foreground'}>{item.userName}</span>
                                <span className="text-xs text-muted-foreground">{item.userEmail}</span>
                            </div>
                        </TableCell>
                        <TableCell>
                        <Badge variant={getFeedbackTypeBadgeVariant(item.feedbackType)} className="capitalize">
                            {item.feedbackType}
                        </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs sm:max-w-sm md:max-w-md">
                           <button
                              onClick={() => openMessageDialog(item)}
                              className={`truncate text-left w-full block hover:underline focus:outline-none ${!item.isRead ? 'text-foreground' : 'text-foreground'}`}
                              title="Click to view full message"
                            >
                              {item.message}
                            </button>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{item.pageContext || 'N/A'}</TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                        {formatDistanceToNow(item.submissionDate, { addSuffix: true })}
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedFeedbackForDialog && (
        <Dialog open={isDialogMessageOpen} onOpenChange={setIsDialogMessageOpen}>
            <DialogContent className="sm:max-w-lg">
            <DialogHeader>
                <DialogTitle className="font-headline text-xl">Feedback Details</DialogTitle>
                <DialogDescription>
                From: {selectedFeedbackForDialog.userName} ({selectedFeedbackForDialog.userEmail})
                </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-3">
                <p className="text-sm">
                    <span className="font-semibold">Type:</span> <Badge variant={getFeedbackTypeBadgeVariant(selectedFeedbackForDialog.feedbackType)} className="capitalize ml-1">{selectedFeedbackForDialog.feedbackType}</Badge>
                </p>
                <p className="text-sm">
                    <span className="font-semibold">Submitted:</span> {formatDistanceToNow(selectedFeedbackForDialog.submissionDate, { addSuffix: true })}
                </p>
                <p className="text-sm">
                    <span className="font-semibold">Page Context:</span> {selectedFeedbackForDialog.pageContext || 'N/A'}
                </p>
                <div>
                    <p className="text-sm font-semibold mb-1">Full Message:</p>
                    <div className="p-3 bg-muted rounded-md max-h-60 overflow-y-auto border">
                        <p className="text-sm text-foreground whitespace-pre-line">{selectedFeedbackForDialog.message}</p>
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogMessageOpen(false)}>Close</Button>
            </DialogFooter>
            </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
