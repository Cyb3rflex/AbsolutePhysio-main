
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Mail, KeyRound, User, Eye, EyeOff, ShieldQuestion, Loader2, FileText } from "lucide-react";
import { recordAuditEvent } from "@/actions/auditActions";
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup, GoogleAuthProvider, User as FirebaseUser } from "firebase/auth";
import { auth } from "@/lib/firebase/clientApp";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createUserProfile, getUserProfile } from "@/services/userService";


// Placeholder for Google Icon
const GoogleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l0.001-0.001l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
);


export default function SignupPage() {
  const { toast } = useToast();
  const router = useRouter();
  
  // Form state
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentInjury, setCurrentInjury] = useState("");
  const [functionalDescription, setFunctionalDescription] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // State for Google Sign-up Flow
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [isGoogleStep2, setIsGoogleStep2] = useState(false);


  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
        toast({ title: "Name Required", description: "Please enter your full name.", variant: "destructive" });
        return;
    }
    if (password !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please check your passwords and try again.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName });

        await createUserProfile(user.uid, { 
            name: displayName, 
            email: user.email!, 
            currentInjury, 
            functionalDescription 
        });

        await recordAuditEvent({
            userId: user.uid,
            userEmail: email,
            actionType: 'USER_SIGNUP_REQUEST',
            details: { displayName, currentInjury, functionalDescription, via: 'email_signup_page' },
        });

        toast({
            title: "Sign-up Successful!",
            description: `Welcome, ${displayName}! Redirecting you to the dashboard.`,
            duration: 7000,
        });

        router.push('/dashboard');

    } catch (error: any) {
        console.error("Signup Error:", error);
        let description = "An unknown error occurred. Please try again.";
        if (error.code) {
          switch (error.code) {
            case 'auth/email-already-in-use':
              description = "This email is already associated with an account. Please log in instead.";
              break;
            case 'auth/weak-password':
              description = "The password is too weak. Please choose a stronger password (at least 6 characters).";
              break;
            case 'auth/invalid-email':
              description = "The email address is not valid. Please check and try again.";
              break;
            default:
              description = `An unexpected error occurred: ${error.message}`;
          }
        }
        
        toast({
            title: "Signup Failed",
            description: description,
            variant: "destructive",
            duration: 9000
        });
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Immediately create the user profile. This is a "write-only" operation from the client.
      // The `createUserProfile` service uses `setDoc` with merge, making it an "upsert".
      // This is robust and avoids client-side read-before-write permission errors.
      await createUserProfile(user.uid, {
          name: user.displayName || 'New Google User',
          email: user.email!,
      });

      await recordAuditEvent({
          userId: user.uid,
          userEmail: user.email || undefined,
          actionType: 'USER_SIGNUP_REQUEST',
          details: { displayName: user.displayName, via: 'google_signup_page' },
      });

      toast({ title: "Sign-Up Successful", description: `Welcome, ${user.displayName}!` });
      
      router.push('/dashboard');
      
    } catch (error: any) {
      console.error("Google Sign-In Error", error);
       let description = "An unexpected error occurred during Google sign-in.";
      if (error.code === 'auth/popup-closed-by-user') {
        description = "Sign-in cancelled. The Google sign-in window was closed.";
      }
      toast({
        title: "Google Sign-In Failed",
        description: description,
        variant: "destructive",
      });
    } finally {
        setIsLoading(false);
    }
  };

  const handleCompleteGoogleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleUser) {
        toast({title: "Error", description: "No authenticated Google user found. Please try again.", variant: "destructive"});
        return;
    }
    setIsLoading(true);

    try {
        await createUserProfile(googleUser.uid, {
            name: googleUser.displayName!,
            email: googleUser.email!,
            currentInjury,
            functionalDescription,
        });

        await recordAuditEvent({
            userId: googleUser.uid,
            userEmail: googleUser.email || undefined,
            actionType: 'USER_SIGNUP_REQUEST',
            details: { 
                displayName: googleUser.displayName,
                via: 'google_signup_page',
                currentInjury, 
                functionalDescription
            },
        });

        toast({
            title: "Sign-up Successful!",
            description: `Welcome, ${googleUser.displayName}! Redirecting you to the dashboard.`,
            duration: 7000,
        });

        router.push('/dashboard');

    } catch (error: any) {
         console.error("Error completing Google Signup:", error);
         toast({
            title: "Signup Completion Failed",
            description: "There was an error saving your details. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <Card className="w-full shadow-2xl">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-headline">
          {isGoogleStep2 ? "Just a Few More Details..." : "Create Your Account"}
        </CardTitle>
        <CardDescription>
          {isGoogleStep2 
            ? `Welcome, ${googleUser?.displayName}! Providing these details helps us tailor your initial experience.`
            : "Provide your details to start your recovery journey."
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isGoogleStep2 ? (
            <form onSubmit={handleCompleteGoogleSignup} className="space-y-4">
                 <div className="flex items-center gap-4 p-3 rounded-md bg-muted">
                    <Avatar className="h-12 w-12">
                        <AvatarImage src={googleUser?.photoURL || undefined} alt={googleUser?.displayName || "User"}/>
                        <AvatarFallback>{googleUser?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">{googleUser?.displayName}</p>
                        <p className="text-sm text-muted-foreground">{googleUser?.email}</p>
                    </div>
                </div>
                <div className="space-y-1.5 pt-2">
                    <Label htmlFor="currentInjury">Current Primary Injury (Optional)</Label>
                    <div className="relative">
                        <ShieldQuestion className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input 
                            id="currentInjury" 
                            type="text" 
                            placeholder="e.g., Right knee sprain" 
                            value={currentInjury}
                            onChange={(e) => setCurrentInjury(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="functionalDescription">Describe Current Functional Abilities (Optional)</Label>
                    <div className="relative">
                        <FileText className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                        <Textarea 
                            id="functionalDescription" 
                            placeholder="e.g., Difficulty walking more than 5 minutes, pain when lifting arm above shoulder..." 
                            value={functionalDescription}
                            onChange={(e) => setFunctionalDescription(e.target.value)}
                            className="pl-10 min-h-[80px]"
                        />
                    </div>
                </div>
                <div className="flex gap-2 pt-2">
                     <Button type="button" variant="outline" onClick={() => { setIsGoogleStep2(false); setGoogleUser(null); }} disabled={isLoading}>
                         Back
                    </Button>
                    <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isLoading}>
                        {isLoading ? <Loader2 className="animate-spin" /> : "Complete Account Request"}
                    </Button>
                </div>
            </form>
        ) : (
            <>
                <form onSubmit={handleSignup} className="space-y-3">
                    <div className="space-y-1.5">
                        <Label htmlFor="displayName">Full Name</Label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input 
                                id="displayName" 
                                type="text" 
                                placeholder="Your Name" 
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                required 
                                className="pl-10"
                            />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="email">Email Address</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input 
                                id="email" 
                                type="email" 
                                placeholder="you@example.com" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required 
                                className="pl-10"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="space-y-1.5">
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input 
                                id="password" 
                                type={showPassword ? "text" : "password"} 
                                placeholder="••••••••" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required 
                                className="pl-10 pr-10"
                            />
                            <Button 
                                type="button" 
                                variant="ghost" 
                                size="icon" 
                                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </Button>
                        </div>
                        </div>
                        <div className="space-y-1.5">
                        <Label htmlFor="confirmPassword">Confirm Password</Label>
                        <div className="relative">
                            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input 
                                id="confirmPassword" 
                                type={showConfirmPassword ? "text" : "password"} 
                                placeholder="••••••••" 
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required 
                                className="pl-10 pr-10"
                            />
                            <Button 
                                type="button" 
                                variant="ghost" 
                                size="icon" 
                                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </Button>
                        </div>
                        </div>
                    </div>
                    
                    <div className="space-y-1.5 pt-2">
                        <Label htmlFor="currentInjuryEmail">Current Primary Injury (Optional)</Label>
                        <div className="relative">
                            <ShieldQuestion className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input 
                                id="currentInjuryEmail" 
                                type="text" 
                                placeholder="e.g., Right knee sprain" 
                                value={currentInjury}
                                onChange={(e) => setCurrentInjury(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="functionalDescriptionEmail">Describe Current Functional Abilities (Optional)</Label>
                        <div className="relative">
                            <FileText className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                            <Textarea 
                                id="functionalDescriptionEmail" 
                                placeholder="e.g., Difficulty walking more than 5 minutes, pain when lifting arm above shoulder..." 
                                value={functionalDescription}
                                onChange={(e) => setFunctionalDescription(e.target.value)}
                                className="pl-10 min-h-[80px]"
                            />
                        </div>
                    </div>
                    
                    <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground pt-2" disabled={isLoading}>
                        {isLoading ? <Loader2 className="animate-spin" /> : "Create Account"}
                    </Button>
                </form>
                <div className="my-3 flex items-center">
                <div className="flex-grow border-t border-border"></div>
                <span className="mx-4 flex-shrink text-xs text-muted-foreground">OR</span>
                <div className="flex-grow border-t border-border"></div>
                </div>
                <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
                    <GoogleIcon />
                    <span className="ml-2">Sign up with Google</span>
                </Button>
            </>
        )}
      </CardContent>
      {!isGoogleStep2 && (
        <CardFooter className="justify-center pt-3">
            <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
                Sign In
            </Link>
            </p>
        </CardFooter>
      )}
    </Card>
  );
}
