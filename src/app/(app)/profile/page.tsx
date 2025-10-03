
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import type { UserProfile } from "@/types";
import { UserCircle, Mail, Edit3, Save, ShieldQuestion, Activity, Calendar, Tag, Loader2, UploadCloud } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { uploadFileAndGetURL } from "@/services/storageService";
import { updateUserPhotoURL, updateUserProfile as updateProfileData } from "@/services/userService";

// Mock User Data (replace with actual data from auth/context)
const MOCK_USER: UserProfile = {
  id: "user1",
  email: "user@example.com",
  displayName: "Alex Johnson",
  photoURL: "https://placehold.co/100x100.png",
  injuryHistory: ["Old ACL tear (left knee)", "Mild rotator cuff strain (right shoulder)"],
  currentInjury: "Right knee sprain",
  recoveryStage: "early rehabilitation",
  lastActivity: new Date(),
};

export default function ProfilePage() {
  const { toast } = useToast();
  const { user, isLoading: isAuthLoading } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      const userProfileData: UserProfile = {
        ...MOCK_USER,
        id: user.uid,
        email: user.email || 'No email provided',
        displayName: user.displayName || 'Anonymous User',
        photoURL: user.photoURL,
      };
      setProfile(userProfileData);
      setFormData({
        displayName: userProfileData.displayName,
        currentInjury: userProfileData.currentInjury,
        recoveryStage: userProfileData.recoveryStage,
        injuryHistory: userProfileData.injuryHistory,
      });
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof UserProfile, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleInjuryHistoryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, injuryHistory: e.target.value.split(',').map(s => s.trim()).filter(s => s) }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        setSelectedFile(file);
        setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    
    try {
        // Upload photo if a new one was selected
        if (selectedFile) {
            toast({ title: "Uploading photo..." });
            const photoURL = await uploadFileAndGetURL(selectedFile, user.uid, 'profile');
            await updateUserPhotoURL(user.uid, photoURL);
            setProfile(prev => prev ? { ...prev, photoURL } : null); // Update local profile state
            toast({ title: "Photo updated successfully!" });
        }
        
        // Update other profile information
        await updateProfileData(user.uid, formData);
        setProfile(prev => ({ ...prev, ...formData } as UserProfile));

        toast({
            title: "Profile Updated",
            description: "Your information has been saved successfully.",
        });

        setIsEditing(false);
        setSelectedFile(null);
        setPreviewImage(null);

    } catch (error) {
        console.error("Failed to save profile:", error);
        toast({
            title: "Save Failed",
            description: "Could not save your profile. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsSaving(false);
    }
  };

  const UserInfoItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | undefined | null }) => (
    <div className="flex items-center space-x-3">
      <Icon className="h-5 w-5 text-primary" />
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-medium">{value || 'Not set'}</p>
      </div>
    </div>
  );

  if (isAuthLoading || !profile) {
    return (
         <div className="container mx-auto py-8">
            <div className="flex items-center justify-between mb-8">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-10 w-32" />
            </div>
            <Card className="shadow-xl">
                 <CardHeader className="flex flex-col items-center text-center border-b pb-6 sm:flex-row sm:text-left sm:items-start">
                    <Skeleton className="h-24 w-24 rounded-full mb-4 sm:mb-0 sm:mr-6" />
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-5 w-52" />
                    </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
            <UserCircle className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold font-headline text-foreground">My Profile</h1>
        </div>
        <Button onClick={() => setIsEditing(!isEditing)} variant={isEditing ? "destructive" : "default"}>
          {isEditing ? 'Cancel Edit' : <><Edit3 className="mr-2 h-4 w-4" /> Edit Profile</>}
        </Button>
      </div>

      <Card className="shadow-xl">
        <CardHeader className="flex flex-col items-center text-center border-b pb-6 sm:flex-row sm:text-left sm:items-start">
          <Avatar className="h-24 w-24 mb-4 sm:mb-0 sm:mr-6 ring-2 ring-primary ring-offset-2">
            <AvatarImage src={previewImage || profile.photoURL || undefined} alt={profile.displayName || "User"} data-ai-hint="person portrait" />
            <AvatarFallback>{profile.displayName?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl font-headline">{profile.displayName}</CardTitle>
            <CardDescription>{profile.email}</CardDescription>
            {profile.lastActivity && (
                 <p className="text-xs text-muted-foreground mt-1">Last active: {new Date(profile.lastActivity).toLocaleDateString()}</p>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {isEditing ? (
            <form className="space-y-6">
              <div>
                <Label htmlFor="photoURL">Profile Photo</Label>
                <div className="relative mt-1">
                    <UploadCloud className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input id="photoURL" type="file" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="pl-10 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"/>
                </div>
              </div>
              <div>
                <Label htmlFor="displayName">Display Name</Label>
                <Input id="displayName" name="displayName" value={formData.displayName || ""} onChange={handleInputChange} />
              </div>
              <div>
                <Label htmlFor="currentInjury">Current Injury</Label>
                <Input id="currentInjury" name="currentInjury" value={formData.currentInjury || ""} onChange={handleInputChange} placeholder="e.g., Right Ankle Sprain" />
              </div>
              <div>
                <Label htmlFor="recoveryStage">Recovery Stage</Label>
                <Select name="recoveryStage" value={formData.recoveryStage} onValueChange={(value) => handleSelectChange("recoveryStage", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select recovery stage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="early rehabilitation">Early Rehabilitation</SelectItem>
                    <SelectItem value="mid-stage rehabilitation">Mid-Stage Rehabilitation</SelectItem>
                    <SelectItem value="late-stage rehabilitation">Late-Stage Rehabilitation</SelectItem>
                    <SelectItem value="maintenance">Maintenance/Prevention</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="injuryHistory">Injury History (comma-separated)</Label>
                <Textarea id="injuryHistory" name="injuryHistory" value={Array.isArray(formData.injuryHistory) ? formData.injuryHistory.join(", ") : ""} onChange={handleInjuryHistoryChange} placeholder="e.g., ACL tear, Shoulder impingement" />
              </div>
              <Button onClick={handleSave} className="w-full sm:w-auto" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          ) : (
            <div className="space-y-6">
              <UserInfoItem icon={Mail} label="Email" value={profile.email} />
              <Separator />
              <h3 className="text-lg font-semibold font-headline flex items-center mt-4"><Activity className="mr-2 h-5 w-5 text-primary"/> Injury & Recovery</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <UserInfoItem icon={ShieldQuestion} label="Current Injury" value={profile.currentInjury} />
                <UserInfoItem icon={Calendar} label="Recovery Stage" value={profile.recoveryStage?.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground flex items-center mb-1"><Tag className="mr-2 h-4 w-4 text-primary"/>Injury History</Label>
                {profile.injuryHistory && profile.injuryHistory.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.injuryHistory.map((item, index) => (
                      <span key={index} className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full">{item}</span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm">No injury history recorded.</p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
