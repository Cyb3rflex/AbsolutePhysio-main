
'use server';
/**
 * @fileOverview A Genkit flow to generate a milestone assessment test for new users.
 *
 * - generateMilestoneAssessment - A function that suggests an assessment test, relevant milestones, and a starting phase.
 * - GenerateMilestoneAssessmentInput - The input type for the function.
 * - GenerateMilestoneAssessmentOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMilestoneAssessmentInputSchema = z.object({
  currentInjury: z.string().describe("The user's primary diagnosed injury (e.g., 'Right knee sprain')."),
  medicalDocumentName: z.string().optional().describe("The name of the uploaded medical document (e.g., 'mri_report.pdf')."),
  medicalDocumentDataUri: z.string().optional().describe("A data URI of the uploaded medical document (e.g., 'data:application/pdf;base64,<encoded_data>'). If provided, use this as the primary source for document analysis."),
  medicalDocumentDate: z.string().optional().describe("The date of the medical document, if available (e.g., 'YYYY-MM-DD')."),
  functionalDescription: z.string().optional().describe("The user's description of their current functional abilities and limitations related to the injury (e.g., 'Difficulty walking more than 5 minutes, pain when lifting arm above shoulder')."),
});
export type GenerateMilestoneAssessmentInput = z.infer<typeof GenerateMilestoneAssessmentInputSchema>;

// Internal schema used for the prompt, which includes the calculated currentDate
const PromptInputSchema = GenerateMilestoneAssessmentInputSchema.extend({
  currentDate: z.string().describe("The current date in YYYY-MM-DD format, used for determining the age of medical documents."),
});


const GenerateMilestoneAssessmentOutputSchema = z.object({
  assessmentName: z.string().describe("A concise name for the suggested assessment test (e.g., 'Initial Knee Stability & Range of Motion Test')."),
  assessmentInstructions: z.string().describe("Clear, step-by-step instructions for the user on how to perform the assessment safely at home. Should be simple and not require special equipment if possible."),
  relevantMilestonesToEvaluate: z.array(z.string()).describe("A list of 2-3 key functional milestones this assessment helps evaluate (e.g., ['Pain-free full knee extension', 'Ability to bear weight for 1 minute', 'Perform 5 mini-squats with good form'])."),
  suggestedStartingPhase: z.enum(['early rehabilitation', 'mid-stage rehabilitation', 'late-stage rehabilitation', 'maintenance']).describe("The suggested rehabilitation phase for the user to start in based on the assessment criteria."),
  justification: z.string().describe("A brief explanation of why this assessment and starting phase are recommended, based on the provided user information, considering the age of any medical documents."),
});
export type GenerateMilestoneAssessmentOutput = z.infer<typeof GenerateMilestoneAssessmentOutputSchema>;

export async function generateMilestoneAssessment(input: GenerateMilestoneAssessmentInput): Promise<GenerateMilestoneAssessmentOutput> {
  return generateMilestoneAssessmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMilestoneAssessmentPrompt',
  input: {schema: PromptInputSchema}, // Use the extended schema that includes currentDate
  output: {schema: GenerateMilestoneAssessmentOutputSchema},
  prompt: `You are an expert AI Physiotherapist. A new user, recently approved for the app, needs an initial assessment to determine their starting rehabilitation phase.

User's Information:
- Current Injury: {{{currentInjury}}}
{{#if medicalDocumentName}}
- Medical Document Provided: {{{medicalDocumentName}}}
  {{#if medicalDocumentDataUri}}
    (Document content: {{media url=medicalDocumentDataUri}})
    {{#if medicalDocumentDate}}
      (User-provided Document Date: {{{medicalDocumentDate}}}. Today's date is {{{currentDate}}}.)
    {{else}}
      (AI: Please attempt to identify the primary date of this medical document from its content. If found, consider its age relative to today's date: {{{currentDate}}}.)
    {{/if}}
  {{else}}
    {{#if medicalDocumentDate}}
      (User-provided Document Date: {{{medicalDocumentDate}}} without document content. Today's date is {{{currentDate}}}.)
    {{else}}
      (No document content or user-provided date available for {{{medicalDocumentName}}}.)
    {{/if}}
  {{/if}}
{{else}}
- No medical document explicitly provided by name or content.
{{/if}}
{{#if functionalDescription}}
- Functional Description: "{{{functionalDescription}}}"
{{else}}
- No functional description provided.
{{/if}}

Based on this information, your task is to:
1.  **Design an 'assessmentName'**: Create a concise name for a simple self-assessment test the user can perform.
2.  **Provide 'assessmentInstructions'**: Detail clear, step-by-step instructions for this test. The test should be safe for someone with the described injury and ideally require no special equipment. Focus on evaluating key functional aspects relevant to the injury.
3.  **List 'relevantMilestonesToEvaluate'**: Identify 2-3 key functional milestones that performing this test will help to evaluate.
4.  **Suggest a 'suggestedStartingPhase'**: Recommend a starting phase: 'early rehabilitation', 'mid-stage rehabilitation', 'late-stage rehabilitation', or 'maintenance'.
5.  **Provide 'justification'**: Briefly explain your reasoning.
    **Crucially, consider the age of the medical document**:
    - Use the 'User-provided Document Date' ({{{medicalDocumentDate}}}) if available.
    - If not, and you were asked to identify a date from the document content, use the date you identified.
    - If no date could be determined from either source, acknowledge this in your justification.
    - Then, apply the following logic for date relevance based on today's date ({{{currentDate}}}):
        - Recent (e.g., within 1-2 months of {{{currentDate}}}): Likely highly relevant.
        - Older (e.g., more than 6 months from {{{currentDate}}}): The user's condition may have changed. Rely more on their functional description in such cases.
        - Very old (e.g., over a year from {{{currentDate}}}): State this and suggest that a more current assessment or clinical review might be beneficial, while still providing your best judgment based on available info.
    - Acknowledge the document's age (or lack of a determined date) and its impact on your assessment in the 'justification'.

Prioritize safety and simplicity. The goal is to get a baseline understanding.
Example for a "Right Knee Sprain", functional description "can walk with a limp", and a user-provided document date 1 month ago:
- justification: "The user-provided document date from 1 month ago suggests the information is recent. Combined with the described limp, an early rehab phase is appropriate..."
Example for a "Shoulder pain", no functional description, and AI identified document date from content as 2 years ago:
- justification: "The AI identified a document date of 2 years ago from the provided content. Given the age of this document and lack of current functional details, it's hard to be precise. However, assuming some chronic element, mid-stage rehab focused on mobility and gentle strengthening is a safe starting point. A current functional description or updated clinical review would be beneficial."
`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
  }
});

const generateMilestoneAssessmentFlow = ai.defineFlow(
  {
    name: 'generateMilestoneAssessmentFlow',
    inputSchema: GenerateMilestoneAssessmentInputSchema, // The flow's public input remains the same
    outputSchema: GenerateMilestoneAssessmentOutputSchema,
  },
  async (input: GenerateMilestoneAssessmentInput) => {
    const currentDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    
    // Create the full input object that matches the prompt's schema
    const promptInput = { ...input, currentDate };

    const {output} = await prompt(promptInput); // Pass the extended input to the prompt
    
    if (!output) {
        throw new Error("The AI failed to generate a valid milestone assessment. Please try rephrasing or contact support if the issue persists.");
    }
    return output;
  }
);
    
