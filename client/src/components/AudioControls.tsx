import { Play, Pause, Settings2, Gauge, Mic, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect } from "react";

interface AudioControlsProps {
  isPlaying: boolean;
  currentSentence: number;
  totalSentences: number;
  speed: number;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  progress: number;
  chapterTitle: string;
  onPlay: () => void;
  onPause: () => void;
  onSeek: (progress: number) => void;
  onSpeedChange: (speed: number) => void;
  onVoiceChange: (voiceName: string) => void;
  onExpandSettings: () => void;
  onClose: () => void;
}

export function AudioControls({
  isPlaying,
  currentSentence,
  totalSentences,
  speed,
  voices,
  selectedVoice,
  progress,
  chapterTitle,
  onPlay,
  onPause,
  onSeek,
  onSpeedChange,
  onVoiceChange,
  onExpandSettings,
  onClose,
}: AudioControlsProps) {
  useEffect(() => {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: chapterTitle,
        artist: "Think and Grow Rich",
        album: "Napoleon Hill",
        artwork: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      });

      navigator.mediaSession.setActionHandler('play', () => {
        onPlay();
      });

      navigator.mediaSession.setActionHandler('pause', () => {
        onPause();
      });

      navigator.mediaSession.setActionHandler('stop', () => {
        onPause();
      });

      navigator.mediaSession.setActionHandler('seekto', (details) => {
        if (details.seekTime !== undefined && totalSentences > 0) {
          const totalDuration = totalSentences * 2;
          const seekProgress = (details.seekTime / totalDuration) * 100;
          onSeek(Math.min(100, Math.max(0, seekProgress)));
        }
      });

      navigator.mediaSession.setActionHandler('nexttrack', () => {
        const nextSentence = Math.min(totalSentences, currentSentence + 10);
        const nextProgress = (nextSentence / totalSentences) * 100;
        onSeek(nextProgress);
      });

      navigator.mediaSession.setActionHandler('previoustrack', () => {
        const prevSentence = Math.max(0, currentSentence - 10);
        const prevProgress = (prevSentence / totalSentences) * 100;
        onSeek(prevProgress);
      });

      const totalDuration = totalSentences * 2;
      const currentPosition = (progress / 100) * totalDuration;

      try {
        navigator.mediaSession.setPositionState({
          duration: totalDuration,
          playbackRate: speed,
          position: currentPosition,
        });
      } catch (error) {
        console.error('Error setting position state:', error);
      }

      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    }

    return () => {
      if ('mediaSession' in navigator) {
        navigator.mediaSession.setActionHandler('play', null);
        navigator.mediaSession.setActionHandler('pause', null);
        navigator.mediaSession.setActionHandler('stop', null);
        navigator.mediaSession.setActionHandler('seekto', null);
        navigator.mediaSession.setActionHandler('nexttrack', null);
        navigator.mediaSession.setActionHandler('previoustrack', null);
      }
    };
  }, [isPlaying, chapterTitle, onPlay, onPause, currentSentence, totalSentences, progress, speed, onSeek]);

  if (totalSentences === 0) {
    return null;
  }

  const speedOptions = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border shadow-lg z-50"
      data-testid="audio-controls"
    >
      <div className="px-4 py-3 space-y-3">
        <div className="flex items-center gap-3">
          <Button
            size="icon"
            variant="ghost"
            onClick={isPlaying ? onPause : onPlay}
            data-testid={isPlaying ? "button-pause" : "button-play"}
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" data-testid="text-chapter-title">
                  {chapterTitle}
                </p>
                <p className="text-xs text-muted-foreground" data-testid="text-progress-info">
                  {currentSentence} / {totalSentences} sentences
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={onClose}
                data-testid="button-close-audio"
                className="shrink-0"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button 
                size="sm" 
                variant="ghost" 
                className="gap-1"
                data-testid="button-speed"
              >
                <Gauge className="h-4 w-4" />
                <span className="text-xs">{speed.toFixed(1)}x</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-36 p-2" align="end">
              <div className="space-y-1">
                {speedOptions.map((speedOption) => (
                  <Button
                    key={speedOption}
                    variant={speed === speedOption ? "secondary" : "ghost"}
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => onSpeedChange(speedOption)}
                    data-testid={`button-speed-${speedOption}`}
                  >
                    {speedOption.toFixed(1)}x
                  </Button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button 
                size="icon" 
                variant="ghost"
                data-testid="button-voice"
              >
                <Mic className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-3" align="end">
              <div className="space-y-2">
                <p className="text-sm font-medium">Select Voice</p>
                <Select 
                  value={selectedVoice?.name || ""} 
                  onValueChange={onVoiceChange}
                >
                  <SelectTrigger data-testid="select-voice-trigger">
                    <SelectValue placeholder="Select a voice" />
                  </SelectTrigger>
                  <SelectContent>
                    {voices.map((voice) => (
                      <SelectItem 
                        key={voice.name} 
                        value={voice.name}
                        data-testid={`select-voice-${voice.name}`}
                      >
                        {voice.name} ({voice.lang})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </PopoverContent>
          </Popover>

          <Button
            size="icon"
            variant="ghost"
            onClick={onExpandSettings}
            data-testid="button-expand-settings"
          >
            <Settings2 className="h-5 w-5" />
          </Button>
        </div>

        <div className="space-y-1">
          <Slider
            value={[progress]}
            min={0}
            max={100}
            step={1}
            onValueChange={([value]) => onSeek(value)}
            className="cursor-pointer"
            data-testid="slider-progress"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{Math.round(progress)}%</span>
            <span>100%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
