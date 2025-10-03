'use server';

/**
 * @fileOverview Summarizes the user's performance insights based on their progress tracking data.
 *
 * - summarizePerformanceInsights - A function that summarizes the user's performance insights.
 * - SummarizePerformanceInsightsInput - The input type for the summarizePerformanceInsights function.
 * - SummarizePerformanceInsightsOutput - The return type for the summarizePerformanceInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizePerformanceInsightsInputSchema = z.object({
  progressData: z.string().describe('The progress data of the user, including exercise completion, feedback scores, and form errors.'),
  currentInjury: z.string().describe('The current injury of the user.'),
  recoveryStage: z.string().describe('The recovery stage of the user.'),
});
export type SummarizePerformanceInsightsInput = z.infer<typeof SummarizePerformanceInsightsInputSchema>;

const SummarizePerformanceInsightsOutputSchema = z.object({
  summary: z.string().describe('A summary of the user performance insights.'),
});
export type SummarizePerformanceInsightsOutput = z.infer<typeof SummarizePerformanceInsightsOutputSchema>;

export async function summarizePerformanceInsights(input: SummarizePerformanceInsightsInput): Promise<SummarizePerformanceInsightsOutput> {
  return summarizePerformanceInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizePerformanceInsightsPrompt',
  input: {schema: SummarizePerformanceInsightsInputSchema},
  output: {schema: SummarizePerformanceInsightsOutputSchema},
  prompt: `You are an AI physiotherapist specializing in analyzing patient progress and providing insights.

  Based on the following progress data, current injury, and recovery stage, provide a summary of the user's performance, highlighting strengths and areas for improvement.

  Progress Data: {{{progressData}}}
  Current Injury: {{{currentInjury}}}
  Recovery Stage: {{{recoveryStage}}}

  Summary:`,
});

const summarizePerformanceInsightsFlow = ai.defineFlow(
  {
    name: 'summarizePerformanceInsightsFlow',
    inputSchema: SummarizePerformanceInsightsInputSchema,
    outputSchema: SummarizePerformanceInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
