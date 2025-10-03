
'use server';
/**
 * @fileOverview A Genkit flow to suggest a pain management protocol based on user input.
 *
 * - suggestPainProtocol - A function that handles the pain protocol suggestion.
 * - SuggestPainProtocolInput - The input type for the suggestPainProtocol function.
 * - SuggestPainProtocolOutput - The return type for the suggestPainProtocol function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestPainProtocolInputSchema = z.object({
  currentInjury: z.string().describe("The user's current diagnosed injury (e.g., 'Right knee sprain')."),
  painDescription: z.string().describe("A detailed description of the pain the user is experiencing, including location, type (e.g., sharp, dull, radiating), intensity (0-10), and aggravating/easing factors."),
  recoveryStage: z.string().describe("The user's current stage of recovery (e.g., 'early rehabilitation', 'mid-stage rehabilitation', 'late-stage rehabilitation', 'maintenance')."),
});
export type SuggestPainProtocolInput = z.infer<typeof SuggestPainProtocolInputSchema>;

const SuggestPainProtocolOutputSchema = z.object({
  suggestedProtocol: z.string().describe("A concise, actionable pain management protocol suggestion. This should include immediate steps the user can take (e.g., RICE, gentle movements, activity modification)."),
  precautions: z.string().describe("Important precautions and red flags the user should be aware of. Advise consultation with a professional if pain is severe or worsens."),
});
export type SuggestPainProtocolOutput = z.infer<typeof SuggestPainProtocolOutputSchema>;

export async function suggestPainProtocol(input: SuggestPainProtocolInput): Promise<SuggestPainProtocolOutput> {
  return suggestPainProtocolFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestPainProtocolPrompt',
  input: {schema: SuggestPainProtocolInputSchema},
  output: {schema: SuggestPainProtocolOutputSchema},
  prompt: `You are an expert AI Physiotherapist. A user is reporting pain related to their physiotherapy recovery.
  Their current diagnosed injury is: {{{currentInjury}}}
  Their current recovery stage is: {{{recoveryStage}}}
  They describe their pain as follows: "{{{painDescription}}}"

  Based on this information, provide:
  1. A 'suggestedProtocol': Offer a concise, actionable pain management protocol. This should focus on immediate self-care steps like RICE, gentle pain-free movements, activity modification, or specific advice relevant to the described pain and injury. Be practical and clear.
  
  2. 'precautions': Analyze the user's 'painDescription' for any "red flag" symptoms. Red flags include, but are not limited to:
    - Pain described as severe, intense, or rated 8/10 or higher.
    - Descriptions of significant, sudden, or rapidly increasing swelling.
    - Mention of inability to bear weight on a limb.
    - New or changing neurological symptoms like numbness, tingling, weakness, or pain described as "radiating".
    - Symptoms like fever, chills, or night sweats accompanying the pain.
  If any red flags are present, the 'precautions' MUST start with a clear directive to STOP and seek immediate medical consultation. For all cases, emphasize that this is not a substitute for professional advice and to consult a professional if pain worsens or doesn't improve. Do not push through sharp pain.

  Keep the language empathetic and supportive. Structure your response clearly.
  Example suggested protocol for minor knee pain: "Consider applying the RICE principle (Rest, Ice, Compression, Elevation) for the next 24-48 hours. Gentle, pain-free range of motion exercises like heel slides can be beneficial. Avoid activities that clearly worsen your pain. Listen to your body."
  Example precautions for severe pain: "STOP. The symptoms you've described, such as a pain level of 9/10 and inability to bear weight, are red flags. Please consult a doctor or seek urgent medical care immediately. This advice is not a substitute for a professional medical evaluation."
  `,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH', // Allows most general wellness advice while blocking harmful content
      },
    ],
  }
});

const suggestPainProtocolFlow = ai.defineFlow(
  {
    name: 'suggestPainProtocolFlow',
    inputSchema: SuggestPainProtocolInputSchema,
    outputSchema: SuggestPainProtocolOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
        // This case might occur if the model generates a response that doesn't match the Zod schema,
        // or if safety filters block the content entirely without throwing an immediate error.
        throw new Error("The AI failed to generate a valid response. This could be due to the nature of the request or safety filters. Please try rephrasing or contact support if the issue persists.");
    }
    return output;
  }
);



