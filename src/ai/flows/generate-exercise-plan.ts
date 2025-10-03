
'use server';

/**
 * @fileOverview Generates a personalized exercise plan with a weekly schedule based on user injury history and recovery stage.
 *
 * - generateExercisePlan - A function that generates the exercise plan and weekly schedule.
 * - GenerateExercisePlanInput - The input type for the generateExercisePlan function.
 * - GenerateExercisePlanOutput - The return type for the generateExercisePlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateExercisePlanInputSchema = z.object({
  injuryHistory: z
    .array(z.string())
    .describe('The user injury history (e.g., ["knee sprain", "shoulder impingement"]).'),
  currentInjury: z.string().describe('The user current injury (e.g., "right knee sprain").'),
  recoveryStage: z.string().describe('The user recovery stage (e.g., "early rehabilitation", "mid-stage rehabilitation", "late-stage rehabilitation", "maintenance").'),
});
export type GenerateExercisePlanInput = z.infer<typeof GenerateExercisePlanInputSchema>;

const ExerciseDetailSchema = z.object({
  name: z.string().describe('The name of the exercise.'),
  description: z.string().describe('A short description of how to perform the exercise.'),
  sets: z.number().describe('The number of sets for the exercise.'),
  reps: z.number().describe('The number of repetitions for the exercise.'),
});

const DailyPlanSchema = z.object({
  day: z.string().describe("Day identifier (e.g., 'Day 1', 'Monday')."),
  type: z.enum(["workout", "rest"]).describe("Type of the day: workout or rest."),
  exercises: z.array(z.string()).optional().describe("List of exercise names for this workout day. These names must correspond to exercises defined in 'detailedExercises'."),
  notes: z.string().optional().describe("Specific notes for this day, if any (e.g., 'Focus on form', 'Light cardio if feeling good').")
});

const GenerateExercisePlanOutputSchema = z.object({
  detailedExercises: z.array(ExerciseDetailSchema).describe('A detailed list of all unique exercises included in the weekly plan, with descriptions, sets, and reps.'),
  weeklySchedule: z.array(DailyPlanSchema).length(7).describe("A 7-day schedule detailing workout and rest days, and which exercises to perform on workout days."),
  overallNotes: z.string().describe('General notes, advice, or precautions for the user regarding the entire plan and schedule (e.g., "Listen to your body", "Stay hydrated", "Consult a physio if pain increases").'),
});

export type GenerateExercisePlanOutput = z.infer<typeof GenerateExercisePlanOutputSchema>;

export async function generateExercisePlan(input: GenerateExercisePlanInput): Promise<GenerateExercisePlanOutput> {
  return generateExercisePlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateExercisePlanPrompt',
  input: {schema: GenerateExercisePlanInputSchema},
  output: {schema: GenerateExercisePlanOutputSchema},
  prompt: `You are an expert physiotherapist. Generate a personalized exercise plan and a 7-day weekly schedule based on the user's injury history, current injury, and recovery stage.

User Information:
- Injury History: {{#if injuryHistory.length}}{{#each injuryHistory}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{else}}None provided{{/if}}
- Current Injury: {{{currentInjury}}}
- Recovery Stage: {{{recoveryStage}}}

Tasks:
1.  **Create 'detailedExercises'**: Design a list of 3-5 specific exercises suitable for the user. For each exercise, provide:
    *   'name': The name of the exercise.
    *   'description': A short, clear description of how to perform it.
    *   'sets': The number of sets.
    *   'reps': The number of repetitions.
2.  **Design a 7-Day 'weeklySchedule'**:
    *   The schedule must span exactly 7 days. Label them "Day 1", "Day 2", ..., "Day 7".
    *   Determine appropriate workout frequency based on the 'recoveryStage':
        *   Early rehabilitation: 2-3 workout days. Focus on gentle, low-load exercises.
        *   Mid-stage rehabilitation: 3-4 workout days. Mix strengthening and mobility.
        *   Late-stage rehabilitation: 3-5 workout days. Include more challenging exercises.
        *   Maintenance: 3-5 workout days. Focus on overall fitness and injury prevention.
    *   For each of the 7 days, specify:
        *   'day': The day identifier (e.g., "Day 1").
        *   'type': Either "workout" or "rest".
        *   'exercises': If it's a "workout" day, provide an array of exercise names from the 'detailedExercises' list that should be performed on this day. Distribute the detailed exercises logically across the workout days. It's okay if not all detailed exercises are used every workout day, or if some are repeated.
        *   'notes': Optional specific notes for that day (e.g., "Focus on form", "Listen to your body", "Warm-up for 5 mins").
3.  **Provide 'overallNotes'**: Include any general advice, precautions, or guidelines for following the plan and schedule. For example, mention the importance of proper form, listening to pain signals, and when to consult a professional if pain worsens.

Ensure all exercise names listed in the 'weeklySchedule.exercises' arrays exactly match the names provided in the 'detailedExercises' list.
The 'weeklySchedule' must contain exactly 7 entries, one for each day.
`,
});

const generateExercisePlanFlow = ai.defineFlow(
  {
    name: 'generateExercisePlanFlow',
    inputSchema: GenerateExercisePlanInputSchema,
    outputSchema: GenerateExercisePlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("The AI failed to generate a valid exercise plan. Please try again or adjust your input.");
    }
    // Basic validation to ensure structure, Zod handles most of this
    if (!output.detailedExercises || !output.weeklySchedule || output.weeklySchedule.length !== 7) {
        throw new Error("AI response is missing critical plan components or weekly schedule is not 7 days.");
    }
    return output;
  }
);

