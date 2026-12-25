import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import CompactHeader from "@/components/CompactHeader";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { Loader2, Mic, ArrowRight, ArrowLeft, CheckCircle2, Minimize2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

type WorkflowStep = "instructions" | "record" | "name" | "training" | "complete";

const voiceNameSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(50, "Name must not exceed 50 characters")
    .regex(/^[a-zA-Z0-9\s]+$/, "Name can only contain letters, numbers, and spaces"),
});

type VoiceNameForm = z.infer<typeof voiceNameSchema>;

const READING_PROMPTS = [
  "Whatever the mind can conceive and believe, it can achieve.",
  "Desire is the starting point of all achievement, not a hope, not a wish, but a keen pulsating desire which transcends everything.",
  "The way to develop decisiveness is to start right where you are, with the very next question you face.",
  "When defeat comes, accept it as a signal that your plans are not sound, rebuild those plans, and set sail once more toward your coveted goal."
];

export default function VoiceTraining() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [currentStep, setCurrentStep] = useState<WorkflowStep>("instructions");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [trainingProgress, setTrainingProgress] = useState(0);

  const form = useForm<VoiceNameForm>({
    resolver: zodResolver(voiceNameSchema),
    defaultValues: {
      name: "",
    },
  });

  const createVoiceMutation = useMutation({
    mutationFn: async (data: { name: string; audioPath: string; duration: number }) => {
      const response = await apiRequest("POST", "/api/voices", data);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to create voice model");
      }
      return response.json();
    },
    onSuccess: async () => {
      setTrainingProgress(30);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setTrainingProgress(60);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setTrainingProgress(90);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setTrainingProgress(100);

      await queryClient.invalidateQueries({ queryKey: ["/api/voices"] });

      setTimeout(() => {
        setCurrentStep("complete");
      }, 500);
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Training Failed",
        description: error.message || "Failed to train voice. Please try again.",
      });
      setCurrentStep("name");
    },
  });

  const handleRecordingComplete = (blob: Blob, duration: number) => {
    setAudioBlob(blob);
    setAudioDuration(duration);
    setCurrentStep("name");
  };

  const handleStartRecording = () => {
    setCurrentStep("record");
  };

  const handleRecordAgain = () => {
    setAudioBlob(null);
    setAudioDuration(0);
    form.reset();
    setCurrentStep("record");
  };

  const handleBackToInstructions = () => {
    setCurrentStep("instructions");
  };

  const onSubmit = async (data: VoiceNameForm) => {
    if (!audioBlob) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No audio recording found. Please record your voice first.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const audioPath = reader.result as string;
      setCurrentStep("training");
      setTrainingProgress(10);
      createVoiceMutation.mutate({
        name: data.name,
        audioPath,
        duration: audioDuration,
      });
    };
    reader.readAsDataURL(audioBlob);
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <CompactHeader title="Train Voice" backTo="/voices" />

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Minimal Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {["instructions", "record", "name", "training"].map((step, index) => (
            <div key={step} className="flex items-center">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all ${
                  currentStep === step
                    ? "bg-primary text-primary-foreground scale-110"
                    : ["instructions", "record", "name", "training"].indexOf(currentStep) >
                      ["instructions", "record", "name", "training"].indexOf(step)
                    ? "bg-primary/30 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {index + 1}
              </div>
              {index < 3 && (
                <div
                  className={`w-8 h-px mx-1 ${
                    ["instructions", "record", "name", "training"].indexOf(currentStep) > index
                      ? "bg-primary/40"
                      : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Instructions */}
        {currentStep === "instructions" && (
          <div className="space-y-6">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
                <Mic className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold">Create Custom Voice</h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Record 30-60 seconds of clear speech to train your personalized voice
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex gap-3 p-3 rounded-lg border bg-card/50">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary">1</span>
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Record 30-60 seconds</p>
                  <p className="text-xs text-muted-foreground">Read prompts at natural pace</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 rounded-lg border bg-card/50">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary">2</span>
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Quiet environment</p>
                  <p className="text-xs text-muted-foreground">Minimize background noise</p>
                </div>
              </div>

              <div className="flex gap-3 p-3 rounded-lg border bg-card/50">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary">3</span>
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">Natural voice</p>
                  <p className="text-xs text-muted-foreground">Use your normal speaking tone</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Reading Prompts:</p>
              {READING_PROMPTS.map((prompt, index) => (
                <p key={index} className="text-sm p-2 rounded border bg-muted/30 italic">
                  "{prompt}"
                </p>
              ))}
            </div>

            <Button
              onClick={handleStartRecording}
              className="w-full gap-2"
              data-testid="button-start-training"
            >
              Start Recording
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Step 2: Record */}
        {currentStep === "record" && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-lg font-semibold mb-2">Record Your Voice</h2>
              <p className="text-sm text-muted-foreground">Read the prompts clearly</p>
            </div>

            <div className="space-y-2">
              {READING_PROMPTS.map((prompt, index) => (
                <p key={index} className="text-sm p-2 rounded border bg-muted/30 italic">
                  "{prompt}"
                </p>
              ))}
            </div>

            <VoiceRecorder
              onRecordingComplete={handleRecordingComplete}
              maxDuration={60}
              minDuration={30}
            />

            <Button
              variant="ghost"
              onClick={handleBackToInstructions}
              className="w-full gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
        )}

        {/* Step 3: Name */}
        {currentStep === "name" && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 dark:bg-green-950 mb-3">
                <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-500" />
              </div>
              <h2 className="text-lg font-semibold">Name Your Voice</h2>
              <p className="text-sm text-muted-foreground">Duration: {formatDuration(audioDuration)}</p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Voice Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="My Professional Voice"
                          data-testid="input-voice-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleRecordAgain}
                    className="flex-1"
                    data-testid="button-record-again"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Record Again
                  </Button>
                  <Button
                    type="submit"
                    disabled={!form.formState.isValid || createVoiceMutation.isPending}
                    className="flex-1 gap-2"
                    data-testid="button-train-voice"
                  >
                    {createVoiceMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing
                      </>
                    ) : (
                      <>
                        Train Voice
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        )}

        {/* Step 4: Training */}
        {currentStep === "training" && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
              <h2 className="text-xl font-semibold">Training Voice</h2>
              <p className="text-sm text-muted-foreground">Analyzing voice patterns...</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{trainingProgress}%</span>
              </div>
              <Progress value={trainingProgress} className="h-2" />
            </div>
          </div>
        )}

        {/* Step 5: Complete */}
        {currentStep === "complete" && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-950 mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-500" />
              </div>
              <h2 className="text-xl font-semibold text-green-900 dark:text-green-100">
                Voice Ready!
              </h2>
              <p className="text-sm text-muted-foreground">
                "{form.getValues("name")}" is available in your voice models
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setLocation("/voice/voice-training")}
                className="flex-1"
              >
                Train Another
              </Button>
              <Button
                onClick={() => setLocation("/voices")}
                className="flex-1 gap-2"
              >
                View Models
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}