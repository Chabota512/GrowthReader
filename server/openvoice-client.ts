/**
 * OpenVoice V2 TTS Service Client
 * 
 * This client provides an interface for communicating with the OpenVoice V2 Python service
 * for voice cloning and text-to-speech generation.
 */

import FormData from 'form-data';
import fs from 'fs';

const TTS_SERVICE_URL = process.env.TTS_SERVICE_URL || 'http://localhost:8000';

export interface VoiceExtractionResult {
  voice_id: string;
  embedding_path: string;
}

export interface TTSGenerationResult {
  audio_url: string;
}

export class OpenVoiceClient {
  private baseUrl: string;
  private serviceAvailable: boolean | null = null;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || TTS_SERVICE_URL;
  }

  /**
   * Check if the OpenVoice service is available
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000),
      });
      
      if (response.ok) {
        const data = await response.json();
        this.serviceAvailable = data.model_loaded === true;
        return this.serviceAvailable;
      }
      
      this.serviceAvailable = false;
      return false;
    } catch (error) {
      console.error('OpenVoice service health check failed:', error);
      this.serviceAvailable = false;
      return false;
    }
  }

  /**
   * Extract voice embedding from audio file
   */
  async extractVoiceEmbedding(
    voiceId: string,
    audioFilePath: string
  ): Promise<VoiceExtractionResult> {
    try {
      const formData = new FormData();
      formData.append('voice_id', voiceId);
      formData.append('audio_file', fs.createReadStream(audioFilePath));

      const response = await fetch(`${this.baseUrl}/api/extract-voice`, {
        method: 'POST',
        body: formData as any,
        headers: formData.getHeaders(),
        // @ts-ignore - duplex is required for Node.js fetch with streams
        duplex: 'half',
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Voice extraction failed: ${error}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Voice extraction error:', error);
      throw error;
    }
  }

  /**
   * Generate TTS with voice cloning
   */
  async generateTTS(
    text: string,
    voiceId: string,
    language: string = 'EN',
    speed: number = 1.0
  ): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice_id: voiceId,
          language,
          speed,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`TTS generation failed: ${error}`);
      }

      const data: TTSGenerationResult = await response.json();
      
      // Return full URL to the audio file
      return `${this.baseUrl}${data.audio_url}`;
    } catch (error) {
      console.error('TTS generation error:', error);
      throw error;
    }
  }

  /**
   * Check if service is currently available (cached result)
   */
  isAvailable(): boolean {
    return this.serviceAvailable === true;
  }
}

// Export singleton instance
export const openVoiceClient = new OpenVoiceClient();
