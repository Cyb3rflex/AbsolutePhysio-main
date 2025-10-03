
"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Exercise } from "@/types";
import { Dumbbell, ArrowLeft, PlayCircle, ShieldAlert, ListChecks, Users, Film, BookOpenCheck } from "lucide-react";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

// Mock data - standardized list
const MOCK_EXERCISES: Exercise[] = [
  { id: "ex1", name: "Quad Sets", description: "This foundational exercise involves isometrically contracting the quadriceps muscles. Lie on your back or sit with your leg straight out in front of you. Press the back of your knee down into the surface, tightening your thigh muscle. Hold the contraction for 5-10 seconds, then relax. Repeat 10-15 times for 2-3 sets. Focus on feeling the muscle work without moving your leg.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Quadriceps"], injurySuitability: ["Knee Sprain", "Post-Op ACL Reconstruction", "Patellar Tendinitis"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Quad+Sets+Demo", equipmentNeeded: ["Yoga Mat", "Towel Roll (optional for under knee)"], rationale: "Essential for re-establishing quadriceps activation post-injury without joint movement, minimizing stress on the healing knee.", guidelineReference: "NICE Guideline CG177 (Osteoarthritis)" },
  { id: "ex2", name: "Heel Slides", description: "Heel slides help improve knee flexion (bending). Lie on your back with your legs straight. Slowly slide the heel of your injured leg towards your buttock, bending your knee as much as comfortable. Hold briefly, then slowly slide your heel back to the starting position. Perform 10-15 repetitions for 2-3 sets. Ensure the movement is controlled and pain-free.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Hamstrings", "Quadriceps (eccentric control)"], injurySuitability: ["Knee Sprain", "Hip Replacement Recovery", "Post-Op Knee Surgery"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Heel+Slides+Demo", equipmentNeeded: ["Smooth Surface (e.g., floor, bed)"], rationale: "Gently improves knee flexion and prevents joint stiffness after surgery or injury. A key component of early active range of motion exercises.", guidelineReference: "Clinical Practice Guidelines for Hip Osteoarthritis" },
  { id: "ex3", name: "Straight Leg Raises", description: "Straight leg raises strengthen the hip flexors and quadriceps. Lie on your back with one leg straight and the other knee bent with your foot flat on the floor. Tighten the thigh muscle of your straight leg and slowly lift it about 6-12 inches off the floor, keeping your knee straight. Hold for a moment, then slowly lower it. Perform 10-15 repetitions for 2-3 sets.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Hip Flexors", "Quadriceps"], injurySuitability: ["Knee Sprain", "Hip Bursitis", "Low Back Strain (with caution)"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=SLR+Demo", equipmentNeeded: ["Yoga Mat"], rationale: "Strengthens the quadriceps and hip flexors without putting direct load through the knee joint, crucial for supporting the knee.", guidelineReference: "JOSPT Clinical Practice Guidelines for Patellofemoral Pain" },
  { id: "ex4", name: "Wall Squats", description: "Lean against a wall and slide down into a squat position. Hold for 15-30 seconds. This exercise helps build quadriceps and glute strength while being gentle on the knees.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Quadriceps", "Glutes"], injurySuitability: ["Patellar Tendinitis", "General Knee Strengthening"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=Wall+Squats+Demo" , equipmentNeeded: ["Wall"], rationale: "Builds lower body strength in a controlled manner, using the wall for support to ensure proper form and reduce knee strain.", guidelineReference: "General Strength & Conditioning Principles" },
  { id: "ex5", name: "Shoulder External Rotation (Band)", description: "Keeping your elbow bent at 90 degrees and tucked into your side, rotate your forearm outwards against the resistance of a band. This strengthens the rotator cuff muscles.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Rotator Cuff", "Infraspinatus", "Teres Minor"], injurySuitability: ["Shoulder Impingement", "Rotator Cuff Strain", "Shoulder Instability"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=Shoulder+Rotation+Demo", equipmentNeeded: ["Resistance Band", "Towel (optional, for under arm)"], rationale: "Specifically targets and strengthens the external rotator cuff muscles, which are vital for shoulder stability and preventing impingement.", guidelineReference: "JOSPT Clinical Practice Guidelines for Shoulder Pain" },
  { id: "ex6", name: "Plank", description: "Hold a push-up position, but rest your weight on your forearms instead of your hands. Keep your body in a straight line from head to heels. Engage your core and hold for 20-60 seconds.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Core", "Abs", "Obliques", "Lower Back"], injurySuitability: ["General Fitness", "Low Back Pain (with caution, ensure proper form)", "Core Strengthening"], difficulty: "advanced", imageURL: "https://placehold.co/800x450.png?text=Plank+Demo", equipmentNeeded: ["Yoga Mat"], rationale: "Develops core strength and stability, which is foundational for protecting the spine and improving overall body mechanics during complex movements.", guidelineReference: "NSCA Guidelines for Core Training" },
  { id: "ex7", name: "Glute Bridges", description: "Lie on your back with knees bent, feet flat on the floor. Lift your hips off the floor until your body forms a straight line from your shoulders to your knees. Squeeze your glutes at the top, then lower back down.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Glutes", "Hamstrings", "Core"], injurySuitability: ["Low Back Pain", "Hip Weakness", "General Strengthening"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Glute+Bridges+Demo", equipmentNeeded: ["Yoga Mat"], rationale: "Activates and strengthens the gluteal muscles, which are crucial for pelvic stability and reducing strain on the lower back. It's a low-impact way to build posterior chain strength.", guidelineReference: "General Strength & Conditioning Principles for Low Back Pain" },
  { id: "ex8", name: "Bird Dog", description: "Start on all fours. Extend one arm straight forward and the opposite leg straight back, keeping your back flat and core engaged. Hold for a moment, then return to the start. Alternate sides.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Core", "Glutes", "Erector Spinae"], injurySuitability: ["Low Back Pain", "Core Instability", "Postural Improvement"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Bird+Dog+Demo", equipmentNeeded: ["Yoga Mat"], rationale: "Improves core stability, proprioception, and balance without putting high load on the spine. It challenges the body to resist rotational forces, which is key for spinal health.", guidelineReference: "McGill's Core Training Principles" },
  { id: "ex9", name: "Clamshells", description: "Lie on your side with your knees bent at a 45-degree angle, with your heels together. Keeping your feet touching, raise your upper knee as high as you can without your hips rolling back. Lower the knee slowly.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Gluteus Medius", "Hip Abductors"], injurySuitability: ["Hip Bursitis", "IT Band Syndrome", "Patellofemoral Pain"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Clamshells+Demo", equipmentNeeded: ["Yoga Mat", "Resistance Band (optional)"], rationale: "Specifically targets the gluteus medius, a key hip stabilizer. Strengthening this muscle can help improve knee tracking and reduce forces on the hip and IT band.", guidelineReference: "JOSPT Clinical Practice Guidelines for Hip Pain" },
  { id: "ex10", name: "Wall Push-ups", description: "Stand facing a wall, about arm's length away. Place your hands on the wall, slightly wider than your shoulders. Bend your elbows and bring your chest towards the wall, keeping your body straight. Push back to the starting position.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Pectorals", "Triceps", "Deltoids"], injurySuitability: ["Shoulder Rehab (early stage)", "General Upper Body Strengthening", "Beginner Fitness"], difficulty: "beginner", imageURL: "https://placehold.co/800x450.png?text=Wall+Push-ups+Demo", equipmentNeeded: ["Wall"], rationale: "Provides a low-impact introduction to the push-up movement, allowing for strengthening of the chest, shoulders, and triceps with minimal stress on the joints. It's an excellent starting point before progressing to floor variations.", guidelineReference: "ACSM's Guidelines for Exercise Testing and Prescription" },
  { id: "ex11", name: "Seated Rows (Band)", description: "Sit on the floor with legs extended. Loop a resistance band around your feet. Pull the band towards your torso, squeezing your shoulder blades together. Keep your back straight.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Rhomboids", "Latissimus Dorsi", "Biceps"], injurySuitability: ["Postural Dysfunction", "Upper Back Weakness", "Shoulder Stability"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=Seated+Rows+Demo", equipmentNeeded: ["Resistance Band"], rationale: "Strengthens the muscles of the upper back, which are crucial for maintaining good posture and supporting shoulder health. This can help counteract the effects of prolonged sitting.", guidelineReference: "NASM Corrective Exercise Specialization" },
  { id: "ex12", name: "Dead Bug", description: "Lie on your back with arms extended towards the ceiling and knees bent at 90 degrees. Slowly lower your right arm and left leg towards the floor, keeping your lower back pressed into the ground. Return to the start and alternate sides.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Core", "Transverse Abdominis", "Hip Flexors"], injurySuitability: ["Core Strengthening", "Low Back Pain Prevention", "Motor Control Training"], difficulty: "intermediate", imageURL: "https://placehold.co/800x450.png?text=Dead+Bug+Demo", equipmentNeeded: ["Yoga Mat"], rationale: "An excellent exercise for developing core stability and lumbo-pelvic control without flexing the spine. It teaches the core to brace while the limbs are in motion.", guidelineReference: "Functional Movement Systems (FMS)" }
];


export default function ExerciseDetailPage() {
  const router = useRouter();
  const params = useParams();
  const exerciseId = params.exerciseId as string;

  // Fetch exercise data based on ID (mocked here)
  const exercise = MOCK_EXERCISES.find(ex => ex.id === exerciseId);

  if (!exercise) {
    return (
      <div className="container mx-auto py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Exercise Not Found</h1>
        <p>The exercise you are looking for does not exist or has been moved.</p>
        <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
      </div>
    );
  }
  
  const getEmbedUrl = (videoUrl: string | undefined): string | null => {
    if (!videoUrl) return null;
    try {
      const url = new URL(videoUrl);
      let videoId = '';
      if (url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com') {
        if (url.pathname === '/watch') {
          videoId = url.searchParams.get('v') || '';
        } else if (url.pathname.startsWith('/embed/')) {
          videoId = url.pathname.substring('/embed/'.length).split('?')[0];
        }
      } else if (url.hostname === 'youtu.be') {
        videoId = url.pathname.substring(1).split('?')[0];
      }
      return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
    } catch (e) {
      console.error("Error parsing video URL for embed:", e);
      return null;
    }
  };
  
  const embedUrl = getEmbedUrl(exercise.videoURL);

  return (
    <div className="container mx-auto py-8">
      <Button variant="outline" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Library
      </Button>

      <Card className="shadow-xl overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">
          <div className="relative aspect-video">
            {embedUrl ? (
              <iframe
                width="100%"
                height="100%"
                src={embedUrl}
                title={exercise.name}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            ) : exercise.imageURL ? (
                 <Image src={exercise.imageURL} alt={exercise.name} data-ai-hint="exercise instruction" layout="fill" objectFit="cover" />
            ) : (
                <div className="bg-muted flex items-center justify-center h-full">
                    <Film className="h-16 w-16 text-muted-foreground" />
                </div>
            )}
          </div>
          <div className="p-6 md:p-8 flex flex-col">
            <Badge variant={exercise.difficulty === "beginner" ? "secondary" : exercise.difficulty === "intermediate" ? "default" : "destructive"} className="capitalize w-fit mb-2">
              {exercise.difficulty}
            </Badge>
            <h1 className="text-3xl font-bold font-headline text-foreground mb-2">{exercise.name}</h1>
            <p className="text-muted-foreground mb-6 leading-relaxed">{exercise.description}</p>

            <Separator className="my-6" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center"><ListChecks className="mr-2 h-5 w-5 text-primary"/> Target Muscles</h3>
                <div className="flex flex-wrap gap-2">
                  {exercise.targetMuscles.map(muscle => (
                    <Badge key={muscle} variant="outline">{muscle}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center"><Users className="mr-2 h-5 w-5 text-primary"/> Injury Suitability</h3>
                <div className="flex flex-wrap gap-2">
                  {exercise.injurySuitability.map(suitability => (
                    <Badge key={suitability} variant="outline">{suitability}</Badge>
                  ))}
                </div>
              </div>
            </div>
            
            {exercise.equipmentNeeded && exercise.equipmentNeeded.length > 0 && (
                 <div>
                    <h3 className="text-lg font-semibold mb-2 flex items-center"><Dumbbell className="mr-2 h-5 w-5 text-primary"/> Equipment Needed</h3>
                    <div className="flex flex-wrap gap-2">
                    {exercise.equipmentNeeded.map(equipment => (
                        <Badge key={equipment} variant="outline">{equipment}</Badge>
                    ))}
                    </div>
                </div>
            )}

            <div className="mt-auto pt-6">
              <Button size="lg" className="w-full" asChild>
                <Link href={`/form-correction/${exercise.id}`}>
                  <PlayCircle className="mr-2 h-5 w-5" /> Start This Exercise
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card className="mt-8 shadow-lg">
        <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline"><BookOpenCheck className="text-primary h-6 w-6"/> Clinical Rationale</CardTitle>
            <CardDescription>Why this exercise is prescribed for you based on clinical guidelines.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <h3 className="font-semibold text-foreground">Rationale</h3>
                <p className="text-sm text-muted-foreground">{exercise.rationale || 'No specific rationale provided.'}</p>
            </div>
            {exercise.guidelineReference && (
                <div>
                    <h3 className="font-semibold text-foreground">Guideline Reference</h3>
                    <p className="text-sm text-muted-foreground">{exercise.guidelineReference}</p>
                </div>
            )}
        </CardContent>
      </Card>

      <Card className="mt-8 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline"><ShieldAlert className="text-destructive h-6 w-6"/> Important Considerations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Always perform exercises within a pain-free range of motion.</p>
            <p>If you experience sharp or increasing pain, stop the exercise and consult your physiotherapist.</p>
            <p>Ensure proper form to maximize benefits and prevent further injury. Watch the demonstration video carefully.</p>
            <p>This information is not a substitute for professional medical advice. Consult with a qualified healthcare provider before starting any new exercise program.</p>
        </CardContent>
      </Card>
    </div>
  );
}
