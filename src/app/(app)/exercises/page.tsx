
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Exercise } from "@/types";
import { Dumbbell, Search, Film, SlidersHorizontal, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


const MOCK_EXERCISES: Exercise[] = [
  { id: "ex1", name: "Quad Sets", description: "Tighten your thigh muscle. Hold for 5-10 seconds.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Quadriceps"], injurySuitability: ["Knee Sprain", "Post-Op ACL"], difficulty: "beginner", imageURL: "https://placehold.co/600x400.png?text=Quad+Sets" , equipmentNeeded: ["Yoga Mat"] },
  { id: "ex2", name: "Heel Slides", description: "Slide your heel towards your buttock, bending your knee.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Hamstrings", "Quadriceps"], injurySuitability: ["Knee Sprain", "Hip Replacement"], difficulty: "beginner", imageURL: "https://placehold.co/600x400.png?text=Heel+Slides", equipmentNeeded: ["Smooth Surface"] },
  { id: "ex3", name: "Straight Leg Raises", description: "Lift your leg straight up about 6-12 inches off the floor.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Hip Flexors", "Quadriceps"], injurySuitability: ["Knee Sprain", "Hip Bursitis"], difficulty: "intermediate", imageURL: "https://placehold.co/600x400.png?text=Straight+Leg+Raises", equipmentNeeded: ["Yoga Mat"] },
  { id: "ex4", name: "Wall Squats", description: "Lean against a wall and slide down into a squat position.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Quadriceps", "Glutes"], injurySuitability: ["Patellar Tendinitis"], difficulty: "intermediate", imageURL: "https://placehold.co/600x400.png?text=Wall+Squats" },
  { id: "ex5", name: "Shoulder External Rotation (Band)", description: "Rotate your forearm outwards against band resistance.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Rotator Cuff"], injurySuitability: ["Shoulder Impingement", "Rotator Cuff Strain"], difficulty: "intermediate", imageURL: "https://placehold.co/600x400.png?text=Shoulder+Rotation", equipmentNeeded: ["Resistance Band"] },
  { id: "ex6", name: "Plank", description: "Hold a push-up position with forearms on the ground.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Core", "Abs"], injurySuitability: ["General Fitness", "Low Back Pain (modified)"], difficulty: "advanced", imageURL: "https://placehold.co/600x400.png?text=Plank" },
  { id: "ex7", name: "Glute Bridges", description: "Lie on your back with knees bent and lift your hips.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Glutes", "Hamstrings", "Core"], injurySuitability: ["Low Back Pain", "Hip Weakness"], difficulty: "beginner", imageURL: "https://placehold.co/600x400.png?text=Glute+Bridges", equipmentNeeded: ["Yoga Mat"] },
  { id: "ex8", name: "Bird Dog", description: "From all fours, extend opposite arm and leg.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Core", "Glutes", "Erector Spinae"], injurySuitability: ["Low Back Pain", "Core Instability"], difficulty: "beginner", imageURL: "https://placehold.co/600x400.png?text=Bird+Dog", equipmentNeeded: ["Yoga Mat"] },
  { id: "ex9", name: "Clamshells", description: "Lying on your side, lift your top knee while keeping feet together.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Gluteus Medius", "Hip Abductors"], injurySuitability: ["Hip Bursitis", "IT Band Syndrome"], difficulty: "beginner", imageURL: "https://placehold.co/600x400.png?text=Clamshells", equipmentNeeded: ["Yoga Mat", "Resistance Band (optional)"] },
  { id: "ex10", name: "Wall Push-ups", description: "Perform a push-up against a wall.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Pectorals", "Triceps", "Deltoids"], injurySuitability: ["Shoulder Rehab (early stage)", "Beginner Fitness"], difficulty: "beginner", imageURL: "https://placehold.co/600x400.png?text=Wall+Push-ups", equipmentNeeded: ["Wall"] },
  { id: "ex11", name: "Seated Rows (Band)", description: "Sitting down, pull a resistance band towards your torso.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Rhomboids", "Latissimus Dorsi", "Biceps"], injurySuitability: ["Postural Dysfunction", "Upper Back Weakness"], difficulty: "intermediate", imageURL: "https://placehold.co/600x400.png?text=Seated+Rows", equipmentNeeded: ["Resistance Band"] },
  { id: "ex12", name: "Dead Bug", description: "Lying on back, lower opposite arm and leg.", videoURL: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", targetMuscles: ["Core", "Transverse Abdominis", "Hip Flexors"], injurySuitability: ["Core Strengthening", "Low Back Pain Prevention"], difficulty: "intermediate", imageURL: "https://placehold.co/600x400.png?text=Dead+Bug", equipmentNeeded: ["Yoga Mat"] }
];

const difficultyLevels: Exercise['difficulty'][] = ['beginner', 'intermediate', 'advanced'];
const allTargetMuscles = Array.from(new Set(MOCK_EXERCISES.flatMap(ex => ex.targetMuscles)));

export default function ExercisesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>(MOCK_EXERCISES);
  const [selectedDifficulties, setSelectedDifficulties] = useState<Set<Exercise['difficulty']>>(new Set());
  const [selectedMuscles, setSelectedMuscles] = useState<Set<string>>(new Set());

  useEffect(() => {
    let exercises = MOCK_EXERCISES;
    if (searchTerm) {
      exercises = exercises.filter(ex => 
        ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ex.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (selectedDifficulties.size > 0) {
      exercises = exercises.filter(ex => selectedDifficulties.has(ex.difficulty));
    }
    if (selectedMuscles.size > 0) {
      exercises = exercises.filter(ex => ex.targetMuscles.some(muscle => selectedMuscles.has(muscle)));
    }
    setFilteredExercises(exercises);
  }, [searchTerm, selectedDifficulties, selectedMuscles]);

  const toggleDifficulty = (difficulty: Exercise['difficulty']) => {
    setSelectedDifficulties(prev => {
      const next = new Set(prev);
      if (next.has(difficulty)) next.delete(difficulty);
      else next.add(difficulty);
      return next;
    });
  };

  const toggleMuscle = (muscle: string) => {
    setSelectedMuscles(prev => {
      const next = new Set(prev);
      if (next.has(muscle)) next.delete(muscle);
      else next.add(muscle);
      return next;
    });
  };


  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <Dumbbell className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold font-headline text-foreground">Exercise Library</h1>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                type="search"
                placeholder="Search exercises..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full"
                />
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                    <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64" align="end">
                    <DropdownMenuLabel>Difficulty</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {difficultyLevels.map(level => (
                    <DropdownMenuCheckboxItem
                        key={level}
                        checked={selectedDifficulties.has(level)}
                        onCheckedChange={() => toggleDifficulty(level)}
                        className="capitalize"
                    >
                        {level}
                    </DropdownMenuCheckboxItem>
                    ))}
                    <DropdownMenuLabel className="mt-2">Target Muscles</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <ScrollArea className="h-[200px]">
                      {allTargetMuscles.map(muscle => (
                      <DropdownMenuCheckboxItem
                          key={muscle}
                          checked={selectedMuscles.has(muscle)}
                          onCheckedChange={() => toggleMuscle(muscle)}
                      >
                          {muscle}
                      </DropdownMenuCheckboxItem>
                      ))}
                    </ScrollArea>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>

      {filteredExercises.length === 0 ? (
        <div className="text-center py-10">
          <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">No Exercises Found</h3>
          <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredExercises.map((ex) => (
            <Card key={ex.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col overflow-hidden">
              <Link href={`/exercises/${ex.id}`} className="block">
                <div className="relative w-full h-48">
                  <Image
                    src={ex.imageURL || "https://placehold.co/600x400.png"}
                    alt={ex.name}
                    data-ai-hint="exercise physiotherapy"
                    layout="fill"
                    objectFit="cover"
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                   <Badge variant={ex.difficulty === "beginner" ? "secondary" : ex.difficulty === "intermediate" ? "default" : "destructive"} className="absolute top-2 right-2 capitalize">{ex.difficulty}</Badge>
                </div>
              </Link>
              <CardHeader className="pt-4 pb-2">
                <Link href={`/exercises/${ex.id}`} className="block">
                  <CardTitle className="font-headline text-lg hover:text-primary transition-colors">{ex.name}</CardTitle>
                </Link>
              </CardHeader>
              <CardContent className="flex-grow pt-0 pb-3">
                <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{ex.description}</p>
                <div className="flex flex-wrap gap-1">
                  {ex.targetMuscles.slice(0,3).map(muscle => (
                    <Badge key={muscle} variant="outline" className="text-xs">{muscle}</Badge>
                  ))}
                  {ex.targetMuscles.length > 3 && <Badge variant="outline" className="text-xs">+{ex.targetMuscles.length - 3} more</Badge>}
                </div>
              </CardContent>
              <CardFooter className="pt-0 border-t mt-auto">
                 <Button variant="ghost" className="w-full justify-between text-primary hover:text-primary/90 hover:bg-primary/10" asChild>
                    <Link href={`/exercises/${ex.id}`}>
                        View Details <ChevronRight className="h-4 w-4"/>
                    </Link>
                 </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}


