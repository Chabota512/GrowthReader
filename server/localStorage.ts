import fs from "fs";
import path from "path";

const FILE_PATH = path.join(process.cwd(), "voices.json");

export interface LocalVoiceData {
  id: string;
  name: string;
  type: 'trained' | 'builtin' | 'imported';
  audioPath: string;
  modelPath: string;
  status: 'recording' | 'uploaded' | 'training' | 'ready' | 'failed';
  duration: number;
  isActive: boolean;
  description?: string;
  avgPitch?: number;
  createdAt: string;
  updatedAt: string;
}

export const localStorage = {
  getVoices(): LocalVoiceData[] {
    if (!fs.existsSync(FILE_PATH)) return [];
    try {
      const raw = fs.readFileSync(FILE_PATH, "utf-8");
      return JSON.parse(raw);
    } catch (error) {
      console.error("Error reading voices.json:", error);
      return [];
    }
  },

  getVoice(id: string): LocalVoiceData | undefined {
    const voices = this.getVoices();
    return voices.find(v => v.id === id);
  },

  saveVoice(voice: LocalVoiceData): void {
    const voices = this.getVoices();
    voices.push(voice);
    fs.writeFileSync(FILE_PATH, JSON.stringify(voices, null, 2));
  },

  updateVoice(id: string, data: Partial<LocalVoiceData>): boolean {
    const voices = this.getVoices();
    const idx = voices.findIndex(v => v.id === id);
    if (idx === -1) return false;
    voices[idx] = { ...voices[idx], ...data, updatedAt: new Date().toISOString() };
    fs.writeFileSync(FILE_PATH, JSON.stringify(voices, null, 2));
    return true;
  },

  deleteVoice(id: string): boolean {
    const voices = this.getVoices();
    const filtered = voices.filter(v => v.id !== id);
    if (filtered.length === voices.length) return false;
    fs.writeFileSync(FILE_PATH, JSON.stringify(filtered, null, 2));
    return true;
  }
};
