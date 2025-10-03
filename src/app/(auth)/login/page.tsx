
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Mail, KeyRound, Eye, EyeOff, Loader2 } from "lucide-react";
import { recordAuditEvent } from "@/actions/auditActions";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "@/lib/firebase/clientApp";
import { createUserProfile, getUserProfile } from "@/services/userService";


// Placeholder for Google Icon
const GoogleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="24px" height="24px"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l0.001-0.001l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/></svg>
);


export default function LoginPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      toast({
        title: "Login Successful",
        description: "Welcome back! Redirecting to dashboard...",
      });

      await recordAuditEvent({
        userId: firebaseUser.uid,
        userEmail: firebaseUser.email || undefined,
        actionType: 'USER_LOGIN_SUCCESS',
        details: { loginMethod: 'email_password' }
      });
      
      // Check for admin role by email
      if (firebaseUser.email === 'AdminMagnan@example.com') {
          router.push('/admin/dashboard');
      } else {
          router.push('/dashboard');
      }

    } catch (error: any) {
        let description = "An unknown error occurred.";
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            description = "Invalid email or password.";
        } else if (error.code) {
            description = `Error: ${error.code}`;
        }
        
        toast({
          title: "Login Failed",
          description: description,
          variant: "destructive",
        });

        // Use a generic user ID for failed login attempts if user is not logged in.
        const auditUserId = auth.currentUser ? auth.currentUser.uid : 'unknown_user_login_attempt';
        await recordAuditEvent({
          userId: auditUserId,
          userEmail: email,
          actionType: 'USER_LOGIN_FAILURE',
          details: { reason: error.code || 'invalid_credentials' }
        });
        
        setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if user profile exists, if not, create it.
      // This handles both login and signup seamlessly.
      const userProfile = await getUserProfile(user.uid);
      if (!userProfile) {
        await createUserProfile(user.uid, {
            name: user.displayName || 'New Google User',
            email: user.email!,
        });
        await recordAuditEvent({
            userId: user.uid,
            userEmail: user.email || undefined,
            actionType: 'USER_SIGNUP_REQUEST',
            details: { displayName: user.displayName, via: 'google_login_page' },
        });
        toast({ title: "Account Created!", description: "Welcome to AbsolutePhysio!" });
      } else {
        toast({ title: "Login Successful", description: `Welcome back, ${user.displayName}!` });
      }

      await recordAuditEvent({
        userId: user.uid,
        userEmail: user.email || undefined,
        actionType: 'USER_LOGIN_SUCCESS',
        details: { loginMethod: 'google' }
      });

      if (user.email === 'AdminMagnan@example.com') {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
      
    } catch (error: any) {
      console.error("Google Sign-In Error", error);
      let description = "An unexpected error occurred during Google sign-in.";
      if (error.code === 'auth/popup-closed-by-user') {
        description = "Sign-in cancelled. The Google sign-in window was closed.";
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        description = "An account already exists with this email address. Please sign in using the original method.";
      }
      
      toast({
        title: "Google Sign-In Failed",
        description: description,
        variant: "destructive",
      });
      
      await recordAuditEvent({
          userId: 'unknown_google_login_attempt',
          actionType: 'USER_LOGIN_FAILURE',
          details: { reason: error.code || 'Google Sign-In Failed' }
      });

    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card className="w-full shadow-2xl">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-headline">Welcome Back!</CardTitle>
        <CardDescription>Sign in to continue your recovery journey.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                id="email" 
                type="email" 
                placeholder="user@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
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
            <div className="text-right">
              <Link href="#" className="text-sm text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
          </div>
          <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" /> : "Sign In"}
          </Button>
        </form>
        <div className="my-6 flex items-center">
          <div className="flex-grow border-t border-border"></div>
          <span className="mx-4 flex-shrink text-xs text-muted-foreground">OR CONTINUE WITH</span>
          <div className="flex-grow border-t border-border"></div>
        </div>
        <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
          <GoogleIcon />
          <span className="ml-2">Sign in with Google</span>
        </Button>
      </CardContent>
      <CardFooter className="justify-center">
        <p className="text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link href="/signup" className="font-medium text-primary hover:underline">
            Sign Up
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
