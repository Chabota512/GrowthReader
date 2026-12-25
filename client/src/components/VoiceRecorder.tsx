import { useState, useRef, useEffect, useCallback } from "react";
import { Mic, Square, Play, Pause, Check, RotateCcw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";

interface VoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob, duration: number) => void;
  onRecordingStart?: () => void;
  maxDuration?: number;
  minDuration?: number;
}

type RecorderState = "idle" | "recording" | "stopped";

export function VoiceRecorder({
  onRecordingComplete,
  onRecordingStart,
  maxDuration = 60,
  minDuration = 10,
}: VoiceRecorderProps) {
  const [state, setState] = useState<RecorderState>("idle");
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const startRecording = async () => {
    try {
      setError(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const errorMsg = "Your browser doesn't support audio recording.";
        setError(errorMsg);
        toast({
          variant: 'destructive',
          title: 'Browser Not Supported',
          description: errorMsg,
        });
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });
      mediaStreamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setState("stopped");
      };

      mediaRecorder.start();
      setState("recording");
      setRecordingTime(0);
      setIsPaused(false);

      // Notify parent that recording started
      onRecordingStart?.();

      timerIntervalRef.current = window.setInterval(() => {
        setRecordingTime((prev) => {
          const newTime = prev + 1;
          if (newTime >= maxDuration) {
            stopRecording();
          }
          return newTime;
        });
      }, 1000);

    } catch (err) {
      if (err instanceof Error) {
        const errorMsg = err.name === "NotAllowedError" 
          ? "Microphone permission denied." 
          : "Failed to start recording.";
        setError(errorMsg);
        toast({
          variant: 'destructive',
          title: 'Recording Failed',
          description: errorMsg,
        });
      }
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      timerIntervalRef.current = window.setInterval(() => {
        setRecordingTime((prev) => {
          const newTime = prev + 1;
          if (newTime >= maxDuration) {
            stopRecording();
          }
          return newTime;
        });
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  const deleteRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setAudioBlob(null);
    setRecordingTime(0);
    setState("idle");
    setError(null);
    setIsPlaying(false);
    setIsPaused(false);
  };

  const playAudio = () => {
    if (audioElementRef.current) {
      audioElementRef.current.play();
      setIsPlaying(true);
    }
  };

  const pauseAudio = () => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      setIsPlaying(false);
    }
  };

  const useRecording = () => {
    if (audioBlob && recordingTime >= minDuration) {
      onRecordingComplete(audioBlob, recordingTime);
    }
  };

  useEffect(() => {
    if (audioUrl && audioElementRef.current) {
      audioElementRef.current.onended = () => {
        setIsPlaying(false);
      };
    }
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const progressPercentage = (recordingTime / maxDuration) * 100;
  const isBelowMinDuration = recordingTime < minDuration;

  // Compact Recording Controls (Minimized View)
  if (state === "recording") {
    return (
      <div className="fixed bottom-4 left-4 right-4 z-50 max-w-2xl mx-auto">
        <Card className="shadow-lg border-2 border-primary/20">
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 flex-1">
                <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                <span className="text-sm font-medium">{formatTime(recordingTime)}</span>
                <span className="text-xs text-muted-foreground">/ {formatTime(maxDuration)}</span>
              </div>

              <div className="flex items-center gap-2">
                {!isPaused ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={pauseRecording}
                  >
                    <Pause className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={resumeRecording}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                )}

                <Button
                  variant="destructive"
                  size="icon"
                  className="h-8 w-8"
                  onClick={stopRecording}
                >
                  <Square className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Progress value={progressPercentage} className="h-1 mt-2" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card data-testid="voice-recorder">
      <CardContent className="p-6 space-y-6">
        {error && (
          <Alert variant="destructive" data-testid="alert-error">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {state === "idle" && (
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center justify-center w-24 h-24 rounded-full bg-primary/10">
              <Mic className="h-12 w-12 text-primary" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold" data-testid="text-recorder-title">
                Ready to Record
              </h3>
              <p className="text-sm text-muted-foreground" data-testid="text-recorder-instructions">
                Read the prompts above clearly
              </p>
              <p className="text-xs text-muted-foreground">
                Min: {formatTime(minDuration)} • Max: {formatTime(maxDuration)}
              </p>
            </div>
            <Button
              onClick={startRecording}
              size="lg"
              className="gap-2"
              data-testid="button-start-recording"
            >
              <Mic className="h-5 w-5" />
              Start Recording
            </Button>
          </div>
        )}

        {state === "stopped" && audioUrl && (
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-accent/10">
                <Check className="h-8 w-8 text-accent" />
              </div>
              <div>
                <p className="text-lg font-semibold">Recording Complete</p>
                <p
                  className="text-2xl font-bold font-mono"
                  data-testid="text-recorded-duration"
                >
                  {formatTime(recordingTime)}
                </p>
              </div>
            </div>

            <audio ref={audioElementRef} src={audioUrl} className="hidden" />

            <div className="flex items-center justify-center gap-4 p-6 bg-muted/50 rounded-lg">
              <Button
                onClick={isPlaying ? pauseAudio : playAudio}
                size="icon"
                variant="ghost"
                data-testid={isPlaying ? "button-pause-preview" : "button-play-preview"}
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6" />
                ) : (
                  <Play className="h-6 w-6" />
                )}
              </Button>
              <div className="flex-1">
                <div className="h-2 bg-primary/20 rounded-full">
                  <div className="h-full bg-primary rounded-full w-0" />
                </div>
              </div>
            </div>

            {isBelowMinDuration && (
              <Alert data-testid="alert-min-duration">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Recording must be at least {formatTime(minDuration)} long
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3">
              <Button
                onClick={deleteRecording}
                variant="outline"
                className="flex-1 gap-2"
                data-testid="button-record-again"
              >
                <RotateCcw className="h-4 w-4" />
                Record Again
              </Button>
              <Button
                onClick={useRecording}
                disabled={isBelowMinDuration}
                className="flex-1 gap-2"
                data-testid="button-use-recording"
              >
                <Check className="h-4 w-4" />
                Use This Recording
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}