/**
 * TTS Service Client for Chatterbox Text-to-Speech Integration
 * 
 * This service provides an interface for text-to-speech generation with custom voice models.
 * 
 * ## Setup Instructions
 * 
 * 1. **Install Chatterbox TTS Service:**
 *    - Clone the Chatterbox repository: `git clone https://github.com/ShoukanLabs/Chatterbox.git`
 *    - Follow the installation instructions in the Chatterbox README
 *    - Start the TTS service (default port: 8000)
 * 
 * 2. **Configure Environment Variables:**
 *    - Set `TTS_SERVICE_URL` in your `.env` file (optional, defaults to 'http://localhost:8000')
 *    - Example: `TTS_SERVICE_URL=http://localhost:8000`
 * 
 * 3. **Train Voice Models:**
 *    - Use Chatterbox's training tools to create custom voice models
 *    - Store voice model files in the Chatterbox models directory
 *    - Reference models by their file path when calling `generateSpeech()`
 * 
 * ## API Contract
 * 
 * The TTS service expects POST requests to `/api/tts` with the following payload:
 * ```json
 * {
 *   "text": "Text to convert to speech",
 *   "voice_model": "path/to/voice/model.pth"
 * }
 * ```
 * 
 * The service returns:
 * ```json
 * {
 *   "audio_url": "http://localhost:8000/generated/audio_123.wav"
 * }
 * ```
 * 
 * ## Fallback Behavior
 * 
 * If the TTS service is unavailable, this client gracefully degrades to browser-based TTS.
 * No errors are thrown - the system continues to function with reduced capabilities.
 */

export interface TTSServiceConfig {
  endpoint: string;
  timeout?: number;
}

export interface TTSResponse {
  success: boolean;
  audioUrl?: string;
  useBrowserTTS?: boolean;
  error?: string;
}

export class TTSService {
  private endpoint: string;
  private timeout: number;
  private serviceAvailable: boolean | null = null;

  constructor(config?: Partial<TTSServiceConfig>) {
    this.endpoint = config?.endpoint || process.env.TTS_SERVICE_URL || 'http://localhost:8000';
    this.timeout = config?.timeout || 10000;
  }

  /**
   * Check if the TTS service is available and responding
   * @returns Promise<boolean> - true if service is available, false otherwise
   */
  async checkServiceStatus(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const response = await fetch(`${this.endpoint}/health`, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      this.serviceAvailable = response.ok;
      return response.ok;
    } catch (error) {
      this.serviceAvailable = false;
      return false;
    }
  }

  /**
   * Get information about the TTS service configuration
   * @returns Service info object with availability, endpoint, and type
   */
  getServiceInfo(): { available: boolean; endpoint: string; type: string } {
    return {
      available: this.serviceAvailable ?? false,
      endpoint: this.endpoint,
      type: this.serviceAvailable ? 'chatterbox' : 'browser-fallback',
    };
  }

  /**
   * Generate speech from text using a custom voice model
   * @param text - The text to convert to speech
   * @param voiceModelPath - Path to the voice model file
   * @returns Promise<string> - URL to the generated audio file, or indication to use browser TTS
   */
  async generateSpeech(text: string, voiceModelPath: string): Promise<string> {
    if (this.serviceAvailable === null) {
      await this.checkServiceStatus();
    }

    if (!this.serviceAvailable) {
      console.log(
        '📢 TTS Service is not available. Falling back to browser TTS.\n' +
        '   To enable custom voice models:\n' +
        `   1. Set TTS_SERVICE_URL environment variable (currently: ${this.endpoint})\n` +
        '   2. Start the Chatterbox TTS service\n' +
        '   3. Train and configure voice models\n' +
        '   See the TTS service documentation for setup instructions.'
      );

      return 'USE_BROWSER_TTS';
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.endpoint}/api/tts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice_model: voiceModelPath,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`TTS service returned status ${response.status}`);
      }

      const data = await response.json();
      
      if (data.audio_url) {
        return data.audio_url;
      } else {
        throw new Error('No audio_url in response');
      }
    } catch (error) {
      console.error('TTS generation error:', error);
      console.log('Falling back to browser TTS due to error');
      
      this.serviceAvailable = false;
      
      return 'USE_BROWSER_TTS';
    }
  }

  /**
   * Generate speech with detailed response information
   * @param text - The text to convert to speech
   * @param voiceModelPath - Path to the voice model file
   * @returns Promise<TTSResponse> - Detailed response with audio URL or fallback info
   */
  async generateSpeechWithResponse(text: string, voiceModelPath: string): Promise<TTSResponse> {
    try {
      const audioUrl = await this.generateSpeech(text, voiceModelPath);
      
      if (audioUrl === 'USE_BROWSER_TTS') {
        return {
          success: true,
          useBrowserTTS: true,
        };
      }

      return {
        success: true,
        audioUrl,
      };
    } catch (error) {
      return {
        success: false,
        useBrowserTTS: true,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}

export const ttsService = new TTSService();
