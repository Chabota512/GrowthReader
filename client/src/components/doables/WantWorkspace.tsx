import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import CompactHeader from "@/components/CompactHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Target, Trash2, Play, Pause, Mic, Square, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import BeadChain from "@/components/doables/BeadChain";
import VisionBoard from "@/components/doables/VisionBoard";
import KillImpossible from "@/components/doables/KillImpossible";
import { triggerConfetti } from "@/lib/confetti";
import type {
  Want,
  ActionLog,
  Reframe,
  ImpossibleReplacement,
  SixStepFormula,
  VisualizationLog,
  VoiceAffirmation,
  Milestone,
  SelfAnalysisResponse,
  BurnedBoat,
  VisionBoard as VisionBoardType,
  VisionBoardImage
} from "@shared/schema";

interface WantWorkspaceProps {
  want: Want;
  onBack: () => void;
}

// Calculate current streak (consecutive days with at least one action)
function calculateCurrentStreak(actionLogs: ActionLog[]): number {
  if (actionLogs.length === 0) return 0;
  
  const sortedLogs = [...actionLogs].sort((a, b) => b.createdAt - a.createdAt);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let streak = 0;
  let currentDate = today;
  
  for (let i = 0; i < sortedLogs.length; i++) {
    const logDate = new Date(sortedLogs[i].createdAt);
    logDate.setHours(0, 0, 0, 0);
    
    if (logDate.getTime() === currentDate.getTime()) {
      streak++;
      currentDate = new Date(currentDate);
      currentDate.setDate(currentDate.getDate() - 1);
      
      // Skip duplicate days
      while (i + 1 < sortedLogs.length) {
        const nextLogDate = new Date(sortedLogs[i + 1].createdAt);
        nextLogDate.setHours(0, 0, 0, 0);
        if (nextLogDate.getTime() === logDate.getTime()) {
          i++;
        } else {
          break;
        }
      }
    } else if (logDate.getTime() < currentDate.getTime()) {
      break;
    }
  }
  
  return streak;
}

// Calculate longest streak in history
function calculateLongestStreak(actionLogs: ActionLog[]): number {
  if (actionLogs.length === 0) return 0;
  
  const sortedLogs = [...actionLogs].sort((a, b) => a.createdAt - b.createdAt);
  const uniqueDays = new Set<string>();
  
  sortedLogs.forEach(log => {
    const date = new Date(log.createdAt);
    date.setHours(0, 0, 0, 0);
    uniqueDays.add(date.toISOString());
  });
  
  const days = Array.from(uniqueDays).sort();
  let longestStreak = 0;
  let currentStreak = 1;
  
  for (let i = 1; i < days.length; i++) {
    const prevDate = new Date(days[i - 1]);
    const currDate = new Date(days[i]);
    const diffDays = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      currentStreak++;
    } else {
      longestStreak = Math.max(longestStreak, currentStreak);
      currentStreak = 1;
    }
  }
  
  return Math.max(longestStreak, currentStreak);
}

export default function WantWorkspace({ want, onBack }: WantWorkspaceProps) {
  const { toast } = useToast();
  const [actionNote, setActionNote] = useState("");
  const [setbackText, setSetbackText] = useState("");
  
  // Formula state
  const [formulaData, setFormulaData] = useState({
    exactAmount: "",
    exchangeValue: "",
    deadline: "",
    plan: ""
  });

  // Visualization Timer state
  const [visualizing, setVisualizing] = useState(false);
  const [visualizationTime, setVisualizationTime] = useState(0);
  const [visualizationNotes, setVisualizationNotes] = useState("");
  const [sensoryDetails, setSensoryDetails] = useState("");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Voice Affirmation state
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Milestone state
  const [newMilestone, setNewMilestone] = useState({ title: "", targetDate: "" });

  // Self-Analysis state
  const analysisQuestions = [
    { id: "q1", text: "What opportunities am I missing because my desire isn't clear?" },
    { id: "q2", text: "What limiting belief stops me from acting in faith like Barnes?" },
    { id: "q3", text: "If I knew I couldn't fail, what would I pursue today?" },
    { id: "q4", text: "Is this task moving me closer to my goal?" }
  ];
  const [selectedQuestion, setSelectedQuestion] = useState<typeof analysisQuestions[0] | null>(null);
  const [analysisResponse, setAnalysisResponse] = useState("");

  // Vision Board state
  const [visionImages, setVisionImages] = useState<VisionBoardImage[]>([]);
  const [visionOverlayText, setVisionOverlayText] = useState(want.title);

  // Queries
  const { data: actionLogs = [] } = useQuery<ActionLog[]>({
    queryKey: ['/api/wants', want.id, 'action-logs'],
  });

  const { data: reframes = [] } = useQuery<Reframe[]>({
    queryKey: ['/api/wants', want.id, 'reframes'],
  });

  const { data: impossibleReplacement } = useQuery<ImpossibleReplacement>({
    queryKey: ['/api/wants', want.id, 'impossible-replacement'],
  });

  const { data: sixStepFormula } = useQuery<SixStepFormula>({
    queryKey: ['/api/wants', want.id, 'six-step-formula'],
  });

  const { data: visualizationLogs = [] } = useQuery<VisualizationLog[]>({
    queryKey: ['/api/wants', want.id, 'visualization-logs'],
  });

  const { data: voiceAffirmations = [] } = useQuery<VoiceAffirmation[]>({
    queryKey: ['/api/wants', want.id, 'voice-affirmations'],
  });

  const { data: milestones = [] } = useQuery<Milestone[]>({
    queryKey: ['/api/wants', want.id, 'milestones'],
  });

  const { data: selfAnalysisResponses = [] } = useQuery<SelfAnalysisResponse[]>({
    queryKey: ['/api/wants', want.id, 'self-analysis-responses'],
  });

  const { data: burnedBoats = [] } = useQuery<BurnedBoat[]>({
    queryKey: ['/api/wants', want.id, 'burned-boats'],
  });

  const { data: visionBoard } = useQuery<VisionBoardType>({
    queryKey: ['/api/wants', want.id, 'vision-board'],
    queryFn: async () => {
      const response = await fetch(`/api/wants/${want.id}/vision-board`);
      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error('Failed to fetch vision board');
      }
      return response.json();
    },
  });

  // Load vision board data
  useEffect(() => {
    if (visionBoard) {
      setVisionImages(visionBoard.images);
      if (visionBoard.overlayText) {
        setVisionOverlayText(visionBoard.overlayText);
      }
    }
  }, [visionBoard]);

  // Mutations
  const deleteWantMutation = useMutation({
    mutationFn: async () => apiRequest('DELETE', `/api/wants/${want.id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chapters'] });
      toast({ title: "Want removed", description: "Your want has been deleted." });
      onBack();
    },
  });

  const createActionLogMutation = useMutation({
    mutationFn: async (data: { wantId: string; note?: string }) =>
      apiRequest('POST', '/api/action-logs', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'action-logs'] });
      setActionNote("");
      
      // Check milestones for confetti
      const newCount = actionLogs.length + 1;
      if (newCount === 7 || newCount === 30 || newCount === 100) {
        triggerConfetti();
      }
      
      toast({ title: "Action logged!", description: "One more bead added to your chain." });
    },
  });

  const createReframeMutation = useMutation({
    mutationFn: async (data: { wantId: string; setback: string }) =>
      apiRequest('POST', '/api/reframes', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'reframes'] });
      setSetbackText("");
      toast({ title: "Pep-talk generated!", description: "AI has reframed your setback." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate pep-talk", variant: "destructive" });
    }
  });

  const createImpossibleReplacementMutation = useMutation({
    mutationFn: async (data: { wantId: string; wantTitle: string }) =>
      apiRequest('POST', '/api/impossible-replacements', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'impossible-replacement'] });
      toast({ title: "Impossible eliminated!", description: "AI has replaced it with belief." });
    },
  });

  const createFormulaMutation = useMutation({
    mutationFn: async (data: typeof formulaData & { wantId: string }) =>
      apiRequest('POST', '/api/six-step-formulas', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'six-step-formula'] });
      toast({ title: "Formula saved!", description: "Your six-step formula has been created." });
    },
  });

  const updateFormulaMutation = useMutation({
    mutationFn: async (data: { id: string; updates: Partial<typeof formulaData> }) =>
      apiRequest('PATCH', `/api/six-step-formulas/${data.id}`, data.updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'six-step-formula'] });
      toast({ title: "Formula updated!", description: "Your changes have been saved." });
    },
  });

  const createVisualizationLogMutation = useMutation({
    mutationFn: async (data: { wantId: string; duration: number; visualizationNotes: string; sensoryDetails?: string }) =>
      apiRequest('POST', '/api/visualization-logs', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'visualization-logs'] });
      setVisualizationNotes("");
      setSensoryDetails("");
      setVisualizationTime(0);
      toast({ title: "Visualization logged!", description: "Your visualization session has been saved." });
    },
  });

  const createVoiceAffirmationMutation = useMutation({
    mutationFn: async (data: { wantId: string; audioUrl: string; transcription?: string }) =>
      apiRequest('POST', '/api/voice-affirmations', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'voice-affirmations'] });
      setAudioBlob(null);
      setAudioUrl("");
      toast({ title: "Affirmation saved!", description: "AI is analyzing your emotional delivery." });
    },
  });

  const createMilestoneMutation = useMutation({
    mutationFn: async (data: { wantId: string; title: string; targetDate?: string; order: number }) =>
      apiRequest('POST', '/api/milestones', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'milestones'] });
      setNewMilestone({ title: "", targetDate: "" });
      toast({ title: "Milestone added!", description: "One step closer to your goal." });
    },
  });

  const updateMilestoneMutation = useMutation({
    mutationFn: async (data: { id: string; updates: Partial<Milestone> }) =>
      apiRequest('PATCH', `/api/milestones/${data.id}`, data.updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'milestones'] });
    },
  });

  const deleteMilestoneMutation = useMutation({
    mutationFn: async (id: string) => apiRequest('DELETE', `/api/milestones/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'milestones'] });
      toast({ title: "Milestone deleted", description: "Milestone removed from your plan." });
    },
  });

  const createSelfAnalysisResponseMutation = useMutation({
    mutationFn: async (data: { wantId: string; questionId: string; questionText: string; response: string }) =>
      apiRequest('POST', '/api/self-analysis-responses', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'self-analysis-responses'] });
      setAnalysisResponse("");
      setSelectedQuestion(null);
      toast({ title: "Response saved!", description: "Your self-reflection has been recorded." });
    },
  });

  const createOrUpdateVisionBoardMutation = useMutation({
    mutationFn: async (data: { wantId: string; images: VisionBoardImage[]; overlayText?: string }) => {
      if (visionBoard) {
        return apiRequest('PATCH', `/api/vision-boards/${visionBoard.id}`, {
          images: data.images,
          overlayText: data.overlayText,
        });
      } else {
        return apiRequest('POST', '/api/vision-boards', data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/wants', want.id, 'vision-board'] });
    },
  });

  // Populate form when formula loads
  useEffect(() => {
    if (sixStepFormula) {
      setFormulaData({
        exactAmount: sixStepFormula.exactAmount,
        exchangeValue: sixStepFormula.exchangeValue,
        deadline: sixStepFormula.deadline,
        plan: sixStepFormula.plan,
      });
    }
  }, [sixStepFormula]);

  // Visualization timer effect
  useEffect(() => {
    if (visualizing) {
      timerRef.current = setInterval(() => {
        setVisualizationTime(prev => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [visualizing]);

  // Handlers
  const handleStampAction = () => {
    createActionLogMutation.mutate({ wantId: want.id, note: actionNote || undefined });
  };

  const handleReframe = () => {
    if (!setbackText.trim()) {
      toast({ title: "Describe the setback", description: "Tell us what happened so AI can help.", variant: "destructive" });
      return;
    }
    createReframeMutation.mutate({ wantId: want.id, setback: setbackText.trim() });
  };

  const handleKillImpossible = () => {
    createImpossibleReplacementMutation.mutate({ wantId: want.id, wantTitle: want.title });
  };

  const handleSaveFormula = () => {
    if (sixStepFormula) {
      updateFormulaMutation.mutate({ id: sixStepFormula.id, updates: formulaData });
    } else {
      createFormulaMutation.mutate({ ...formulaData, wantId: want.id });
    }
  };

  const handleStartVisualization = () => setVisualizing(true);
  const handleStopVisualization = () => setVisualizing(false);
  
  const handleSaveVisualization = () => {
    if (!visualizationNotes.trim()) {
      toast({ title: "Add your notes", description: "Describe what you visualized.", variant: "destructive" });
      return;
    }
    createVisualizationLogMutation.mutate({
      wantId: want.id,
      duration: visualizationTime,
      visualizationNotes: visualizationNotes.trim(),
      sensoryDetails: sensoryDetails.trim() || undefined,
    });
  };

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (error) {
      toast({ title: "Microphone access denied", description: "Please allow microphone access to record.", variant: "destructive" });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const handleSaveAffirmation = () => {
    if (!audioUrl) {
      toast({ title: "Record your affirmation", description: "Please record before saving.", variant: "destructive" });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      createVoiceAffirmationMutation.mutate({ wantId: want.id, audioUrl: reader.result as string });
    };
    if (audioBlob) {
      reader.readAsDataURL(audioBlob);
    }
  };

  const handleAddMilestone = () => {
    if (!newMilestone.title.trim()) {
      toast({ title: "Enter milestone title", description: "What's the next step?", variant: "destructive" });
      return;
    }
    const nextOrder = milestones.length;
    createMilestoneMutation.mutate({
      wantId: want.id,
      title: newMilestone.title.trim(),
      targetDate: newMilestone.targetDate || undefined,
      order: nextOrder,
    });
  };

  const handleToggleMilestone = (milestone: Milestone) => {
    updateMilestoneMutation.mutate({ id: milestone.id, updates: { isCompleted: !milestone.isCompleted } });
  };

  const handleDeleteMilestone = (id: string) => {
    deleteMilestoneMutation.mutate(id);
  };

  const handleSaveAnalysis = () => {
    if (!selectedQuestion || !analysisResponse.trim()) {
      toast({ title: "Complete your response", description: "Please answer the question.", variant: "destructive" });
      return;
    }
    createSelfAnalysisResponseMutation.mutate({
      wantId: want.id,
      questionId: selectedQuestion.id,
      questionText: selectedQuestion.text,
      response: analysisResponse.trim(),
    });
  };

  const handleVisionBoardChange = (images: VisionBoardImage[]) => {
    setVisionImages(images);
    createOrUpdateVisionBoardMutation.mutate({
      wantId: want.id,
      images,
      overlayText: visionOverlayText,
    });
  };

  const handleOverlayTextChange = (text: string) => {
    setVisionOverlayText(text);
    createOrUpdateVisionBoardMutation.mutate({
      wantId: want.id,
      images: visionImages,
      overlayText: text,
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header with photo background */}
      <div 
        className="relative h-36 bg-cover bg-center"
        style={{ backgroundImage: want.image ? `url(${want.image})` : 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary) / 0.5) 100%)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-background" />
        <div className="relative h-full flex flex-col">
          <CompactHeader title={want.title}>
            <Button variant="ghost" size="icon" onClick={onBack} data-testid="button-back-wants">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (confirm('Are you sure you want to delete this want?')) {
                  deleteWantMutation.mutate();
                }
              }}
              data-testid="button-delete-want"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </CompactHeader>
          <div className="flex-1 flex items-end px-3 pb-2">
            <div className="w-full">
              <h1 className="text-base font-bold text-white mb-0.5">{want.title}</h1>
              <div className="flex gap-2 text-xs text-white/80">
                <span>{actionLogs.length} actions</span>
                <span>•</span>
                <span>{milestones.filter(m => m.isCompleted).length}/{milestones.length} milestones</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-3 py-3 space-y-3">
        {/* Bead Chain Progress */}
        <BeadChain
          beadCount={actionLogs.length}
          streak={calculateCurrentStreak(actionLogs)}
          longestStreak={calculateLongestStreak(actionLogs)}
        />

        {/* Vision Board */}
        <VisionBoard
          wantTitle={want.title}
          images={visionImages}
          overlayText={visionOverlayText}
          onImagesChange={handleVisionBoardChange}
          onOverlayTextChange={handleOverlayTextChange}
        />

        {/* Kill Impossible */}
        <KillImpossible
          replacementPhrase={impossibleReplacement?.replacementPhrase}
          onKill={handleKillImpossible}
          isLoading={createImpossibleReplacementMutation.isPending}
        />

        {/* Action Logger */}
        <Card>
          <CardContent className="compact-card space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              Log Daily Action
            </h3>
            <Textarea
              placeholder="What action did you take today?"
              value={actionNote}
              onChange={(e) => setActionNote(e.target.value)}
              className="min-h-[60px] text-xs"
              data-testid="textarea-action-note"
            />
            <Button
              onClick={handleStampAction}
              disabled={createActionLogMutation.isPending}
              className="w-full"
              size="sm"
              data-testid="button-stamp-action"
            >
              Stamp Action
            </Button>
          </CardContent>
        </Card>

        {/* AI Pep Talk */}
        <Card>
          <CardContent className="compact-card space-y-2">
            <h3 className="text-xs font-semibold">AI Pep-Talk</h3>
            <Textarea
              placeholder="Describe your setback..."
              value={setbackText}
              onChange={(e) => setSetbackText(e.target.value)}
              className="min-h-[60px] text-xs"
              data-testid="textarea-setback"
            />
            <Button
              onClick={handleReframe}
              disabled={createReframeMutation.isPending}
              className="w-full"
              size="sm"
              data-testid="button-reframe"
            >
              {createReframeMutation.isPending ? "Generating..." : "Get Pep-Talk"}
            </Button>
            {reframes.length > 0 && (
              <div className="compact-list mt-2">
                {reframes.map(reframe => (
                  <div key={reframe.id} className="p-2 bg-muted/30 rounded-md">
                    <p className="text-xs font-medium mb-0.5">Setback: {reframe.setback}</p>
                    <p className="text-xs text-muted-foreground">{reframe.pepTalk}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Six-Step Formula */}
        <Card>
          <CardContent className="compact-card space-y-2">
            <h3 className="text-xs font-semibold">Six-Step Formula</h3>
            <div className="space-y-1">
              <Label htmlFor="exact-amount" className="text-xs">1. Exact Amount</Label>
              <Input
                id="exact-amount"
                value={formulaData.exactAmount}
                onChange={(e) => setFormulaData(prev => ({ ...prev, exactAmount: e.target.value }))}
                placeholder="$100,000"
                className="text-xs"
                data-testid="input-exact-amount"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="exchange-value" className="text-xs">2. Exchange Value</Label>
              <Textarea
                id="exchange-value"
                value={formulaData.exchangeValue}
                onChange={(e) => setFormulaData(prev => ({ ...prev, exchangeValue: e.target.value }))}
                placeholder="What will you give in return?"
                className="text-xs"
                data-testid="textarea-exchange-value"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="deadline" className="text-xs">3. Deadline</Label>
              <Input
                id="deadline"
                type="date"
                value={formulaData.deadline}
                onChange={(e) => setFormulaData(prev => ({ ...prev, deadline: e.target.value }))}
                data-testid="input-deadline"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="plan" className="text-xs">4. Plan</Label>
              <Textarea
                id="plan"
                value={formulaData.plan}
                onChange={(e) => setFormulaData(prev => ({ ...prev, plan: e.target.value }))}
                placeholder="Your definite plan..."
                className="text-xs"
                data-testid="textarea-plan"
              />
            </div>
            <Button onClick={handleSaveFormula} className="w-full" size="sm" data-testid="button-save-formula">
              {sixStepFormula ? "Update" : "Save"}
            </Button>
          </CardContent>
        </Card>

        {/* Visualization Timer */}
        <Card>
          <CardContent className="compact-card space-y-2">
            <h3 className="text-xs font-semibold">Visualization Practice</h3>
            <div className="text-center">
              <p className="text-2xl font-bold mb-2">{formatTime(visualizationTime)}</p>
              <div className="flex gap-2 justify-center">
                {!visualizing ? (
                  <Button onClick={handleStartVisualization} size="sm" data-testid="button-start-visualization">
                    <Play className="w-3.5 h-3.5 mr-1" />
                    Start
                  </Button>
                ) : (
                  <Button onClick={handleStopVisualization} variant="destructive" size="sm" data-testid="button-stop-visualization">
                    <Pause className="w-3.5 h-3.5 mr-1" />
                    Stop
                  </Button>
                )}
              </div>
            </div>
            <Textarea
              placeholder="What did you visualize?"
              value={visualizationNotes}
              onChange={(e) => setVisualizationNotes(e.target.value)}
              className="text-xs"
              data-testid="textarea-visualization-notes"
            />
            <Textarea
              placeholder="Sensory details (optional)"
              value={sensoryDetails}
              onChange={(e) => setSensoryDetails(e.target.value)}
              className="text-xs"
              data-testid="textarea-sensory-details"
            />
            <Button
              onClick={handleSaveVisualization}
              disabled={createVisualizationLogMutation.isPending}
              className="w-full"
              size="sm"
              data-testid="button-save-visualization"
            >
              Save
            </Button>
          </CardContent>
        </Card>

        {/* Voice Affirmations */}
        <Card>
          <CardContent className="compact-card space-y-2">
            <h3 className="text-xs font-semibold">Voice Affirmations</h3>
            <div className="flex gap-2">
              {!recording ? (
                <Button onClick={handleStartRecording} size="sm" data-testid="button-start-recording">
                  <Mic className="w-3.5 h-3.5 mr-1" />
                  Record
                </Button>
              ) : (
                <Button onClick={handleStopRecording} variant="destructive" size="sm" data-testid="button-stop-recording">
                  <Square className="w-3.5 h-3.5 mr-1" />
                  Stop
                </Button>
              )}
              {audioUrl && (
                <Button onClick={handleSaveAffirmation} size="sm" data-testid="button-save-affirmation">
                  Save
                </Button>
              )}
            </div>
            {audioUrl && (
              <audio src={audioUrl} controls className="w-full" data-testid="audio-player" />
            )}
          </CardContent>
        </Card>

        {/* Milestones */}
        <Card>
          <CardContent className="compact-card space-y-2">
            <h3 className="text-xs font-semibold">Milestones</h3>
            <div className="flex gap-2">
              <Input
                placeholder="Milestone title"
                value={newMilestone.title}
                onChange={(e) => setNewMilestone(prev => ({ ...prev, title: e.target.value }))}
                className="text-xs"
                data-testid="input-milestone-title"
              />
              <Input
                type="date"
                value={newMilestone.targetDate}
                onChange={(e) => setNewMilestone(prev => ({ ...prev, targetDate: e.target.value }))}
                className="text-xs"
                data-testid="input-milestone-date"
              />
              <Button onClick={handleAddMilestone} size="icon" data-testid="button-add-milestone">
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </div>
            <div className="compact-list">
              {milestones.map(milestone => (
                <div key={milestone.id} className="flex items-center gap-2 p-2 bg-muted/30 rounded-md">
                  <Checkbox
                    checked={milestone.isCompleted}
                    onCheckedChange={() => handleToggleMilestone(milestone)}
                    data-testid={`checkbox-milestone-${milestone.id}`}
                  />
                  <span className={milestone.isCompleted ? "line-through text-muted-foreground flex-1 text-xs" : "flex-1 text-xs"}>
                    {milestone.title}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteMilestone(milestone.id)}
                    data-testid={`button-delete-milestone-${milestone.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Self-Analysis */}
        <Card>
          <CardContent className="compact-card space-y-2">
            <h3 className="text-xs font-semibold">Self-Analysis</h3>
            <div className="compact-list">
              {analysisQuestions.map(q => (
                <Button
                  key={q.id}
                  variant={selectedQuestion?.id === q.id ? "default" : "outline"}
                  onClick={() => setSelectedQuestion(q)}
                  className="w-full text-left justify-start text-xs"
                  size="sm"
                  data-testid={`button-question-${q.id}`}
                >
                  {q.text}
                </Button>
              ))}
            </div>
            {selectedQuestion && (
              <>
                <Textarea
                  placeholder="Your response..."
                  value={analysisResponse}
                  onChange={(e) => setAnalysisResponse(e.target.value)}
                  className="min-h-[60px] text-xs"
                  data-testid="textarea-analysis-response"
                />
                <Button onClick={handleSaveAnalysis} className="w-full" size="sm" data-testid="button-save-analysis">
                  Save
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
