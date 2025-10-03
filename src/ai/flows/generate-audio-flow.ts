
'use server';
/**
 * @fileOverview A Genkit flow to generate audio from text using a TTS model.
 *
 * - generateAudio - A function that handles the text-to-speech conversion.
 * - GenerateAudioInput - The input type for the generateAudio function.
 * - GenerateAudioOutput - The return type for the generateAudio function.
 */
import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';
import { googleAI } from '@genkit-ai/googleai';

// Define the input schema for the audio generation flow.
const GenerateAudioInputSchema = z.string().describe('The text to be converted to speech.');
export type GenerateAudioInput = z.infer<typeof GenerateAudioInputSchema>;

// Define the output schema for the audio generation flow.
const GenerateAudioOutputSchema = z.object({
  media: z.string().describe("The generated audio as a data URI in WAV format. Expected format: 'data:audio/wav;base64,<encoded_data>'."),
});
export type GenerateAudioOutput = z.infer<typeof GenerateAudioOutputSchema>;


/**
 * Converts raw PCM audio data to a Base64-encoded WAV format.
 * @param pcmData - The raw PCM audio buffer.
 * @param channels - Number of audio channels.
 * @param rate - The sample rate of the audio.
 * @param sampleWidth - The width of each audio sample in bytes.
 * @returns A promise that resolves to the Base64-encoded WAV string.
 */
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', (d) => {
      bufs.push(d);
    });
    writer.on('end', () => {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

// Define the main Genkit flow for text-to-speech.
const generateAudioFlow = ai.defineFlow(
  {
    name: 'generateAudioFlow',
    inputSchema: GenerateAudioInputSchema,
    outputSchema: GenerateAudioOutputSchema,
  },
  async (text) => {
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            // A standard, clear voice suitable for instructions.
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: text,
    });
    
    if (!media) {
      throw new Error('No audio media was returned from the AI.');
    }

    // The returned audio is raw PCM data in a base64 string.
    // It needs to be converted to a playable format like WAV.
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    
    const wavData = await toWav(audioBuffer);

    return {
      media: 'data:audio/wav;base64,' + wavData,
    };
  }
);


/**
 * Public-facing wrapper function to call the TTS flow.
 * @param input - The text to convert to speech.
 * @returns A promise that resolves to the audio data URI.
 */
export async function generateAudio(input: GenerateAudioInput): Promise<GenerateAudioOutput> {
  return generateAudioFlow(input);
}
