
"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { FilesetResolver, PoseLandmarker, PoseLandmarkerResult } from "@mediapipe/tasks-vision";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Exercise } from "@/types";
import { Video, AlertCircle, CheckCircle, Volume2, MicOff, Camera, CameraOff, SkipForward, Square, Play, Pause, Film, Loader2, Youtube, VolumeX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { cn } from "@/lib/utils"; // Import cn utility
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { generateAudio } from "@/ai/flows/generate-audio-flow";

// Mock data - Standardized list
const MOCK_EXERCISES: Exercise[] = [
  { id: "ex1", name: "Quad Sets", description: "This foundational exercise involves isometrically contracting the quadriceps muscles. Lie on your back or sit with your leg straight out in front of you. Press the back of your knee down into the surface, tightening your thigh muscle. Hold the contraction for 5-10 seconds, then relax. Repeat 10-15 times for 2-3 sets. Focus on feeling the muscle work without moving your leg.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Quadriceps"], injurySuitability: ["Knee Sprain", "Post-Op ACL Reconstruction", "Patellar Tendinitis"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Quad+Sets+Demo", equipmentNeeded: ["Yoga Mat", "Towel Roll (optional for under knee)"] },
  { id: "ex2", name: "Heel Slides", description: "Heel slides help improve knee flexion (bending). Lie on your back with your legs straight. Slowly slide the heel of your injured leg towards your buttock, bending your knee as much as comfortable. Hold briefly, then slowly slide your heel back to the starting position. Perform 10-15 repetitions for 2-3 sets. Ensure the movement is controlled and pain-free.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Hamstrings", "Quadriceps (eccentric control)"], injurySuitability: ["Knee Sprain", "Hip Replacement Recovery", "Post-Op Knee Surgery"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Heel+Slides+Demo", equipmentNeeded: ["Smooth Surface (e.g., floor, bed)"] },
  { id: "ex3", name: "Straight Leg Raises", description: "Straight leg raises strengthen the hip flexors and quadriceps. Lie on your back with one leg straight and the other knee bent with your foot flat on the floor. Tighten the thigh muscle of your straight leg and slowly lift it about 6-12 inches off the floor, keeping your knee straight. Hold for a moment, then slowly lower it. Perform 10-15 repetitions for 2-3 sets.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Hip Flexors", "Quadriceps"], injurySuitability: ["Knee Sprain", "Hip Bursitis", "Low Back Strain (with caution)"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=SLR+Demo", equipmentNeeded: ["Yoga Mat"] },
  { id: "ex4", name: "Wall Squats", description: "Lean against a wall and slide down into a squat position. Hold for 15-30 seconds. This exercise helps build quadriceps and glute strength while being gentle on the knees.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Quadriceps", "Glutes"], injurySuitability: ["Patellar Tendinitis", "General Knee Strengthening"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=Wall+Squats+Demo" , equipmentNeeded: ["Wall"] },
  { id: "ex5", name: "Shoulder External Rotation (Band)", description: "Keeping your elbow bent at 90 degrees and tucked into your side, rotate your forearm outwards against the resistance of a band. This strengthens the rotator cuff muscles.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Rotator Cuff", "Infraspinatus", "Teres Minor"], injurySuitability: ["Shoulder Impingement", "Rotator Cuff Strain", "Shoulder Instability"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=Shoulder+Rotation+Demo", equipmentNeeded: ["Resistance Band", "Towel (optional, for under arm)"] },
  { id: "ex6", name: "Plank", description: "Hold a push-up position, but rest your weight on your forearms instead of your hands. Keep your body in a straight line from head to heels. Engage your core and hold for 20-60 seconds.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Core", "Abs", "Obliques", "Lower Back"], injurySuitability: ["General Fitness", "Low Back Pain (with caution, ensure proper form)", "Core Strengthening"], difficulty: "advanced", imageURL: "https://placehold.co/800x450.png?text=Plank+Demo", equipmentNeeded: ["Yoga Mat"] },
  { id: "ex7", name: "Glute Bridges", description: "Lie on your back with knees bent, feet flat on the floor. Lift your hips off the floor until your body forms a straight line from your shoulders to your knees. Squeeze your glutes at the top, then lower back down.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Glutes", "Hamstrings", "Core"], injurySuitability: ["Low Back Pain", "Hip Weakness", "General Strengthening"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Glute+Bridges+Demo", equipmentNeeded: ["Yoga Mat"] },
  { id: "ex8", name: "Bird Dog", description: "Start on all fours. Extend one arm straight forward and the opposite leg straight back, keeping your back flat and core engaged. Hold for a moment, then return to the start. Alternate sides.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Core", "Glutes", "Erector Spinae"], injurySuitability: ["Low Back Pain", "Core Instability", "Postural Improvement"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Bird+Dog+Demo", equipmentNeeded: ["Yoga Mat"] },
  { id: "ex9", name: "Clamshells", description: "Lie on your side with your knees bent at a 45-degree angle, with your heels together. Keeping your feet touching, raise your upper knee as high as you can without your hips rolling back. Lower the knee slowly.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Gluteus Medius", "Hip Abductors"], injurySuitability: ["Hip Bursitis", "IT Band Syndrome", "Patellofemoral Pain"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Clamshells+Demo", equipmentNeeded: ["Yoga Mat", "Resistance Band (optional)"] },
  { id: "ex10", name: "Wall Push-ups", description: "Stand facing a wall, about arm's length away. Place your hands on the wall, slightly wider than your shoulders. Bend your elbows and bring your chest towards the wall, keeping your body straight. Push back to the starting position.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Pectorals", "Triceps", "Deltoids"], injurySuitability: ["Shoulder Rehab (early stage)", "General Upper Body Strengthening", "Beginner Fitness"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Wall+Push-ups+Demo", equipmentNeeded: ["Wall"] },
  { id: "ex11", name: "Seated Rows (Band)", description: "Sit on the floor with legs extended. Loop a resistance band around your feet. Pull the band towards your torso, squeezing your shoulder blades together. Keep your back straight.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Rhomboids", "Latissimus Dorsi", "Biceps"], injurySuitability: ["Postural Dysfunction", "Upper Back Weakness", "Shoulder Stability"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=Seated+Rows+Demo", equipmentNeeded: ["Resistance Band"] },
  { id: "ex12", name: "Dead Bug", description: "Lie on your back with arms extended towards the ceiling and knees bent at 90 degrees. Slowly lower your right arm and left leg towards the floor, keeping your lower back pressed into the ground. Return to the start and alternate sides.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Core", "Transverse Abdominis", "Hip Flexors"], injurySuitability: ["Core Strengthening", "Low Back Pain Prevention", "Motor Control Training"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=Dead+Bug+Demo", equipmentNeeded: ["Yoga Mat"] }
];


export default function FormCorrectionPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const exerciseId = params.exerciseId as string;
  
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const [isMicOn, setIsMicOn] = useState(false);
  const [feedback, setFeedback] = useState<string[]>([]);
  const [repsDone, setRepsDone] = useState(0);
  const [setsDone, setSetsDone] = useState(0);
  const [exerciseState, setExerciseState] = useState<"idle" | "running" | "paused" | "finished">("idle");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [demoVideoUrl, setDemoVideoUrl] = useState<string | null>(null);
  const [isDemoVideoDialogOpen, setIsDemoVideoDialogOpen] = useState(false);
  
  // State for voice guidance
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // New state for MediaPipe
  const [poseLandmarker, setPoseLandmarker] = useState<PoseLandmarker | null>(null);
  const [isMediaPipeLoading, setIsMediaPipeLoading] = useState(true);
  const lastVideoTimeRef = useRef(-1);
  const requestRef = useRef<number>();

  // Derived values for current exercise
  const targetRepsPerSet = exercise ? Math.max(10, (exercise.targetMuscles?.length || 0) * 2 + 8) : 10;
  const totalSets = exercise ? Math.max(2, Math.min(4, (exercise.targetMuscles?.length || 0) + 1)) : 3;

  // Initialize MediaPipe PoseLandmarker
  useEffect(() => {
    async function setupMediaPipe() {
      try {
        const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm");
        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `/models/pose_landmarker_full.task`,
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numPoses: 1,
          minPoseDetectionConfidence: 0.6,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.6,
          outputSegmentationMasks: false,
        });
        setPoseLandmarker(landmarker);
        setIsMediaPipeLoading(false);
        toast({ title: "AI Model Ready", description: "The form correction model has loaded successfully." });
      } catch (error) {
        console.error("Error setting up MediaPipe PoseLandmarker:", error);
        toast({ title: "Initialization Error", description: "Could not load the AI model for form correction.", variant: "destructive" });
        setIsMediaPipeLoading(false);
      }
    }
    setupMediaPipe();
  }, [toast]);

  // Find exercise details on mount
  useEffect(() => {
    const foundExercise = MOCK_EXERCISES.find(ex => ex.id === exerciseId);
    if (foundExercise) {
      setExercise(foundExercise);
      if (foundExercise.videoURL) {
        setDemoVideoUrl(getLoopingYouTubeEmbedUrl(foundExercise.videoURL));
      }
    }
    setIsLoading(false);
  }, [exerciseId]);

  const getLoopingYouTubeEmbedUrl = (videoUrl: string): string | null => {
    if (!videoUrl) return null;
    try {
      const url = new URL(videoUrl);
      let videoId = '';
      if (url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com') {
        if (url.pathname === '/watch') {
          videoId = url.searchParams.get('v') || '';
        } else if (url.pathname.startsWith('/embed/')) {
          videoId = url.pathname.substring('/embed/'.length).split('?')[0];
        } else if (url.pathname.startsWith('/live/')) {
          videoId = url.pathname.substring('/live/'.length).split('?')[0];
        }
      } else if (url.hostname === 'youtu.be') {
        videoId = url.pathname.substring(1).split('?')[0];
      }

      if (videoId) {
        const params = new URLSearchParams();
        params.append('autoplay', '1');
        params.append('mute', '1');
        params.append('loop', '1');
        params.append('playlist', videoId); 
        params.append('controls', '0'); 
        params.append('showinfo', '0'); 
        params.append('modestbranding', '1'); 
        params.append('rel', '0'); 
        return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
      }
    } catch (e) {
      console.error("Error parsing video URL for embed:", e);
      return null;
    }
    return null;
  };

  // Effect for the prediction loop
  useEffect(() => {
    if (!isCameraOn || exerciseState !== "running" || !poseLandmarker) {
      return;
    }

    const video = videoRef.current;
    
    const predict = () => {
      if (video && video.readyState >= 2) {
        const currentTime = video.currentTime;
        if (currentTime > lastVideoTimeRef.current) {
          lastVideoTimeRef.current = currentTime;
          const results = poseLandmarker.detectForVideo(video, performance.now());
          
          // --- Simulation logic is triggered from the loop ---
          if (results && results.landmarks.length > 0) {
            if (Math.random() > 0.98) { // Slower chance for feedback ~once per second
              const randomFormFeedback = ["Keep your back straight!", "Good form!", "Lower your hips slightly.", "Excellent pace."];
              let newFeedbackEntry = randomFormFeedback[Math.floor(Math.random() * randomFormFeedback.length)];
              setFeedback(prev => [newFeedbackEntry, ...prev.slice(0, 2)]);
            }
            if (Math.random() > 0.97) { // Slower chance for rep count
              setRepsDone(r => {
                if (r >= targetRepsPerSet) return r; // Don't count past target
                const currentReps = r + 1;
                if (currentReps === targetRepsPerSet) {
                  setFeedback(prev => [`Awesome! That's all ${targetRepsPerSet} reps for this set. Click 'Finish Set'.`, ...prev.slice(0, 2)]);
                } else {
                  setFeedback(prev => [`Rep ${currentReps} counted. Good job!`, ...prev.slice(0, 2)]);
                }
                return currentReps;
              });
            }
          }
        }
      }
      requestRef.current = requestAnimationFrame(predict);
    };
    
    requestRef.current = requestAnimationFrame(predict);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isCameraOn, exerciseState, poseLandmarker, targetRepsPerSet]);

  // Effect for Camera Stream Cleanup on Component Unmount
  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    };
  }, []);
  
  // Effect to play audio when URL is set
  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play().catch(error => {
        console.error("Audio playback failed:", error);
        toast({ title: "Audio Playback Error", description: "Could not play audio automatically.", variant: "destructive"});
      });
    }
  }, [audioUrl, toast]);


  const enableCamera = async () => {
    if (isMediaPipeLoading) {
      toast({ title: "Model Loading", description: "Please wait for the AI model to finish loading." });
      return;
    }
    
    if (hasCameraPermission === false) {
       toast({
          variant: 'destructive',
          title: 'Camera Access Required',
          description: 'Please enable camera permissions in your browser settings to continue.',
        });
        return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasCameraPermission(true);
      setIsCameraOn(true);
      toast({ title: "Camera ON", description: "Your camera is now active." });
    } catch (err) {
      console.error("Error accessing camera:", err);
      setHasCameraPermission(false);
      setIsCameraOn(false);
    }
  };

  const disableCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
    setExerciseState("idle");
    toast({ title: "Camera OFF", description: "Your camera has been turned off." });
  };
  
  const toggleCamera = () => {
    if (isCameraOn) {
      disableCamera();
    } else {
      enableCamera();
    }
  };

  const toggleMic = () => setIsMicOn(!isMicOn);
  
  const startExercise = () => {
    if (isMediaPipeLoading) {
        toast({title: "Model Loading", description: "Please wait for the AI model to finish loading.", variant: "default"});
        return;
    }
    if (!isCameraOn || hasCameraPermission !== true) {
        toast({title: "Camera Required", description: "Please turn on your camera to start.", variant: "destructive"});
        return;
    }
    setExerciseState("running");
    setRepsDone(0);
    setFeedback(["Exercise started. Maintain good form!"]);
  };

  const pauseExercise = () => setExerciseState("paused");

  const resumeExercise = () => {
    if (exerciseState === "paused") {
        setExerciseState("running");
        toast({ title: `Starting Set ${setsDone + 1}`, description: "Focus on your form!"});
    }
  };
  
  const finishSet = () => {
    const newSetsDone = setsDone + 1;
    setSetsDone(newSetsDone);
    setRepsDone(0);
  
    if (exercise && newSetsDone >= totalSets ) {
        finishExercise();
    } else {
        toast({
            title: `Set ${newSetsDone} Complete!`, 
            description: `Great job! Rest for 30-60 seconds before your next set.`,
            variant: "default",
            className: "bg-primary text-primary-foreground"
        });
        setExerciseState("paused"); 
    }
  };

  const finishExercise = () => {
    setExerciseState("finished");
    toast({title: "Exercise Finished!", description: `Great work completing all sets of ${exercise?.name || 'the exercise'}!`, variant: "default", className: "bg-primary text-primary-foreground"});
    toast({ title: "Recovery Tip", description: "Remember to cool down and stay hydrated." });
  };

  const handlePlayAudioInstructions = async () => {
    if (!exercise?.description || isGeneratingAudio) return;
    setIsGeneratingAudio(true);
    try {
      const { media } = await generateAudio(exercise.description);
      setAudioUrl(media);
    } catch (error) {
      console.error("Failed to generate audio:", error);
      toast({ title: "Audio Generation Failed", description: "Could not generate voice guidance.", variant: "destructive"});
    }
    setIsGeneratingAudio(false);
  };


  if (isLoading) {
    return <div className="container mx-auto py-8 text-center"><Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" /></div>;
  }

  if (!exercise) {
    return (
      <div className="container mx-auto py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Exercise Not Found</h1>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <Card className="shadow-xl overflow-hidden">
        <CardHeader className="border-b">
          <div className="flex justify-between items-start gap-4">
            <div>
              <CardTitle className="font-headline text-2xl flex items-center gap-2">
                <Video className="text-primary" /> {exercise.name} - Form Correction
              </CardTitle>
              <CardDescription>
                {exercise.description}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={handlePlayAudioInstructions}
              disabled={isGeneratingAudio || !exercise.description}
              aria-label="Play exercise instructions"
            >
              {isGeneratingAudio ? <Loader2 className="h-5 w-5 animate-spin" /> : audioUrl ? <VolumeX className="h-5 w-5"/> : <Volume2 className="h-5 w-5" />}
            </Button>
          </div>
            <Alert variant="default" className="mt-2 bg-primary/10 border-primary/20">
                <AlertCircle className="h-5 w-5 text-primary" />
                <AlertTitle className="font-semibold text-primary">Camera Setup Tip</AlertTitle>
                <AlertDescription className="text-primary/90">
                    For best results, ensure your full body is visible, you have good lighting, and the camera is about 6-8 feet away.
                </AlertDescription>
            </Alert>
        </CardHeader>
        <CardContent className="p-0 md:p-0">
          <div className="grid md:grid-cols-3 gap-0 min-h-[calc(60vh+100px)] md:min-h-[60vh]">
            <div className="md:col-span-2 bg-muted flex items-center justify-center relative aspect-video md:aspect-auto">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className={cn(
                  "w-full h-full object-cover transition-opacity duration-300",
                  { "opacity-100": isCameraOn },
                  { "opacity-0": !isCameraOn && videoRef.current?.srcObject === null } // Hide if camera off AND stream is null
                )}
              ></video>
              {!isCameraOn && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                   {hasCameraPermission === false ? (
                      <Alert variant="destructive" className="max-w-md bg-background">
                          <AlertCircle className="h-4 w-4" />
                          <AlertTitle>Camera Access Denied</AlertTitle>
                          <AlertDescription>
                            To use form correction, please grant camera permission in your browser settings, then reload this page.
                          </AlertDescription>
                      </Alert>
                  ) : (
                      <>
                        <CameraOff className="h-24 w-24 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">Camera is off. Turn on your camera for form correction.</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Position your camera so your entire body is visible during the exercise (approx. 6-8 feet away). Good lighting also helps!
                        </p>
                        <Button onClick={enableCamera} className="mt-4" disabled={isMediaPipeLoading}>
                          {isMediaPipeLoading ? <Loader2 className="mr-2 animate-spin"/> : <Camera className="mr-2"/>}
                          {isMediaPipeLoading ? "AI Model Loading..." : "Turn On Camera"}
                        </Button>
                      </>
                  )}
                </div>
              )}
               <div className="absolute top-4 right-4 flex gap-2 z-10">
                <Button onClick={toggleCamera} variant={isCameraOn ? "destructive" : "outline"} size="icon" className="bg-background/70 hover:bg-background/90">
                    {isCameraOn ? <CameraOff className="h-5 w-5"/> : <Camera className="h-5 w-5"/>}
                </Button>
                <Button onClick={toggleMic} variant={isMicOn ? "destructive" : "outline"} size="icon" className="bg-background/70 hover:bg-background/90">
                    {isMicOn ? <MicOff className="h-5 w-5"/> : <Volume2 className="h-5 w-5"/>}
                </Button>
              </div>
            </div>

            <div className="md:col-span-1 p-6 bg-background border-l flex flex-col justify-between">
              <div className="overflow-y-auto"> 
                {demoVideoUrl && (
                  <Dialog open={isDemoVideoDialogOpen} onOpenChange={setIsDemoVideoDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full mb-6">
                        <Youtube className="mr-2 h-5 w-5 text-destructive"/> Show Demonstration Video
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-xl p-0 overflow-hidden">
                      <div className="aspect-video">
                        <iframe
                          width="100%"
                          height="100%"
                          src={demoVideoUrl}
                          title={`${exercise.name} Demonstration`}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="rounded-t-lg"
                        ></iframe>
                      </div>
                       <DialogFooter className="p-4 bg-muted border-t">
                        <Button variant="outline" onClick={() => setIsDemoVideoDialogOpen(false)}>Close</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}

                <h3 className="text-lg font-semibold mb-2">Live Feedback:</h3>
                {feedback.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto mb-4 p-2 border rounded-md bg-muted/50"> 
                    {feedback.map((msg, index) => (
                      <Alert key={index} variant={msg.includes("Good") || msg.includes("Excellent") || msg.includes("Awesome") ? "default" : "destructive"} className={`${msg.includes("Good") || msg.includes("Excellent")|| msg.includes("Awesome") ? "border-primary bg-primary/10" : ""}`}>
                        {msg.includes("Good") || msg.includes("Excellent")|| msg.includes("Awesome") ? <CheckCircle className="h-4 w-4 text-primary" /> : <AlertCircle className="h-4 w-4 text-destructive" />}
                        <AlertDescription className="text-xs">{msg}</AlertDescription>
                      </Alert>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground mb-4">Start the exercise to get feedback.</p>
                )}

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Reps: {repsDone} / {targetRepsPerSet}</span> 
                    <span>Sets: {setsDone} / {totalSets}</span>
                  </div>
                  <Progress value={(setsDone / totalSets) * 100 + (repsDone / targetRepsPerSet / totalSets) * 100 } className="h-3" />
                </div>
              </div>
              
              <div className="space-y-3 mt-auto pt-4 border-t"> 
                {exerciseState === "idle" && <Button onClick={startExercise} size="lg" className="w-full" disabled={isMediaPipeLoading}><Play className="mr-2"/>{isMediaPipeLoading ? "Loading AI..." : "Start Exercise"}</Button>}
                {exerciseState === "running" && <Button onClick={pauseExercise} variant="outline" size="lg" className="w-full"><Pause className="mr-2"/>Pause</Button>}
                {exerciseState === "paused" && <Button onClick={resumeExercise} size="lg" className="w-full"><Play className="mr-2"/>Resume Next Set</Button>}
                
                {(exerciseState === "running" || exerciseState === "paused") ? (
                    <div className="grid grid-cols-2 gap-2">
                        <Button 
                            onClick={finishSet} 
                            variant="secondary" 
                            className="w-full" 
                            disabled={repsDone < targetRepsPerSet || exerciseState === "idle" || exerciseState === "finished"}
                        >
                            Finish Set
                        </Button>
                        <Button onClick={finishExercise} variant="destructive" className="w-full">End Exercise</Button>
                    </div>
                ): null}

                {exerciseState === "finished" && (
                     <Alert className="border-primary bg-primary/10 text-primary">
                        <CheckCircle className="h-5 w-5 text-primary"/>
                        <AlertTitle className="font-semibold">Exercise Complete!</AlertTitle>
                        <AlertDescription>Well done! Remember to log your RPE and any notes.</AlertDescription>
                        <Button onClick={() => router.push('/my-plan')} className="mt-3 w-full">Back to Plan</Button>
                    </Alert>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <audio ref={audioRef} src={audioUrl || undefined} className="hidden" />
    </div>
  );
}
