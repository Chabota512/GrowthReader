import { Play, Pause, Square, ChevronLeft, ChevronRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useQuery } from "@tanstack/react-query";
import type { VoiceModel } from "@shared/schema";

interface AudioSettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPlaying: boolean;
  currentSentence: number;
  totalSentences: number;
  speed: number;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  selectedVoiceModelId?: string | null;
  progress: number;
  chapterTitle: string;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onSpeedChange: (speed: number) => void;
  onVoiceChange: (voiceName: string) => void;
  onVoiceModelChange: (voiceId: string | null) => void;
  onNext?: () => void;
  onPrevious?: () => void;
}

export function AudioSettingsPanel({
  open,
  onOpenChange,
  isPlaying,
  currentSentence,
  totalSentences,
  speed,
  voices,
  selectedVoice,
  selectedVoiceModelId,
  progress,
  chapterTitle,
  onPlay,
  onPause,
  onStop,
  onSpeedChange,
  onVoiceChange,
  onVoiceModelChange,
  onNext,
  onPrevious,
}: AudioSettingsPanelProps) {
  const { data: voiceModels = [], isLoading: isLoadingVoices } = useQuery<VoiceModel[]>({
    queryKey: ["/api/voices"],
  });

  const readyVoiceModels = voiceModels.filter((model) => model.status === 'ready');
  const trainedVoices = readyVoiceModels.filter(v => v.type === 'trained');
  const builtinVoices = readyVoiceModels.filter(v => v.type === 'builtin');
  const importedVoices = readyVoiceModels.filter(v => v.type === 'imported');
  const hasCustomVoice = selectedVoiceModelId !== null && selectedVoiceModelId !== undefined;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        side="bottom" 
        className="h-auto max-h-[85vh] overflow-y-auto"
        data-testid="audio-settings-panel"
      >
        <SheetHeader>
          <SheetTitle data-testid="text-panel-title">Audio Settings</SheetTitle>
          <SheetDescription data-testid="text-panel-chapter">
            {chapterTitle}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div className="flex items-center justify-center gap-4">
            <Button
              size="lg"
              variant="outline"
              onClick={isPlaying ? onPause : onPlay}
              data-testid={isPlaying ? "button-panel-pause" : "button-panel-play"}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-5 w-5 mr-2" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-5 w-5 mr-2" />
                  Play
                </>
              )}
            </Button>

            <Button
              size="lg"
              variant="outline"
              onClick={onStop}
              data-testid="button-panel-stop"
            >
              <Square className="h-5 w-5 mr-2" />
              Stop
            </Button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Playback Speed</label>
              <span className="text-sm text-muted-foreground" data-testid="text-speed-value">
                {speed.toFixed(1)}x
              </span>
            </div>
            <Slider
              value={[speed]}
              min={0.5}
              max={2.0}
              step={0.1}
              onValueChange={([value]) => onSpeedChange(value)}
              data-testid="slider-panel-speed"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0.5x</span>
              <span>2.0x</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Voice Model</label>
              {hasCustomVoice && (
                <Badge variant="secondary" data-testid="badge-custom-voice">
                  Custom Voice
                </Badge>
              )}
            </div>
            <Select 
              value={selectedVoiceModelId || "browser"} 
              onValueChange={(value) => onVoiceModelChange(value === "browser" ? null : value)}
              disabled={isLoadingVoices}
            >
              <SelectTrigger data-testid="select-voice-model-trigger">
                <SelectValue placeholder="Select voice model" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="browser" data-testid="select-voice-model-browser">
                  Browser TTS
                </SelectItem>
                
                {builtinVoices.length > 0 && (
                  <>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      Built-in Voices
                    </div>
                    {builtinVoices.map((model) => (
                      <SelectItem 
                        key={model.id} 
                        value={model.id}
                        data-testid={`select-voice-model-${model.id}`}
                      >
                        {model.name}
                      </SelectItem>
                    ))}
                  </>
                )}
                
                {trainedVoices.length > 0 && (
                  <>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      My Trained Voices
                    </div>
                    {trainedVoices.map((model) => (
                      <SelectItem 
                        key={model.id} 
                        value={model.id}
                        data-testid={`select-voice-model-${model.id}`}
                      >
                        {model.name}
                      </SelectItem>
                    ))}
                  </>
                )}
                
                {importedVoices.length > 0 && (
                  <>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      Imported Voices
                    </div>
                    {importedVoices.map((model) => (
                      <SelectItem 
                        key={model.id} 
                        value={model.id}
                        data-testid={`select-voice-model-${model.id}`}
                      >
                        {model.name}
                      </SelectItem>
                    ))}
                  </>
                )}
              </SelectContent>
            </Select>
            {hasCustomVoice && readyVoiceModels.length === 0 && (
              <Alert data-testid="alert-tts-service-info">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  Custom voice requires external TTS service
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium">Voice</label>
            <Select 
              value={selectedVoice?.name || ""} 
              onValueChange={onVoiceChange}
            >
              <SelectTrigger data-testid="select-panel-voice-trigger">
                <SelectValue placeholder="Select a voice" />
              </SelectTrigger>
              <SelectContent>
                {voices.map((voice) => (
                  <SelectItem 
                    key={voice.name} 
                    value={voice.name}
                    data-testid={`select-panel-voice-${voice.name}`}
                  >
                    {voice.name} ({voice.lang})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Progress</label>
              <span className="text-sm text-muted-foreground" data-testid="text-panel-progress">
                {currentSentence} / {totalSentences} sentences
              </span>
            </div>
            <Progress value={progress} data-testid="progress-panel" />
          </div>

          {(onPrevious || onNext) && (
            <div className="space-y-3">
              <label className="text-sm font-medium">Chapter Navigation</label>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={onPrevious}
                  disabled={!onPrevious}
                  data-testid="button-panel-previous"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Previous Chapter
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={onNext}
                  disabled={!onNext}
                  data-testid="button-panel-next"
                >
                  Next Chapter
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
