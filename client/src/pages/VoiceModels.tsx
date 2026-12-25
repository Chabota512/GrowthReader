
import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { VoiceModel } from "@shared/schema";
import CompactHeader from "@/components/CompactHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Check, 
  Trash2, 
  Upload, 
  Mic, 
  Star,
  PlayCircle,
  Sparkles,
  Download,
  Pause,
  Volume2
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const PREVIEW_TEXT = "Whatever the mind can conceive and believe, it can achieve. Desire is the starting point of all achievement.";

function getStatusBadgeVariant(status: VoiceModel["status"]) {
  switch (status) {
    case "ready":
      return "default";
    case "training":
      return "secondary";
    case "failed":
      return "destructive";
    default:
      return "outline";
  }
}

function getStatusLabel(status: VoiceModel["status"]) {
  switch (status) {
    case "ready":
      return "Ready";
    case "training":
      return "Training";
    case "failed":
      return "Failed";
    case "recording":
      return "Recording";
    case "uploaded":
      return "Uploaded";
    default:
      return status;
  }
}

function getTypeIcon(type: VoiceModel["type"]) {
  switch (type) {
    case "trained":
      return <Mic className="w-4 h-4" />;
    case "builtin":
      return <Sparkles className="w-4 h-4" />;
    case "imported":
      return <Download className="w-4 h-4" />;
  }
}

interface VoiceCardProps {
  voice: VoiceModel;
  onActivate: (id: string) => void;
  onDelete: (id: string) => void;
  onPreview: (id: string) => void;
  isActivating: boolean;
  isDeleting: boolean;
  isPreviewing: boolean;
  canDelete: boolean;
}

function VoiceCard({ voice, onActivate, onDelete, onPreview, isActivating, isPreviewing, canDelete }: VoiceCardProps) {
  return (
    <Card 
      data-testid={`card-voice-${voice.id}`}
      className="relative overflow-hidden transition-all hover:shadow-md"
    >
      {voice.isActive && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-primary" />
      )}
      
      <CardHeader className="p-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {getTypeIcon(voice.type)}
              <CardTitle className="text-base font-semibold truncate">
                {voice.name}
              </CardTitle>
              {voice.isActive && (
                <Star className="w-4 h-4 fill-primary text-primary flex-shrink-0" />
              )}
            </div>
            {voice.description && (
              <CardDescription className="text-xs line-clamp-2 mt-1">
                {voice.description}
              </CardDescription>
            )}
          </div>
          <Badge 
            variant={getStatusBadgeVariant(voice.status)}
            className="text-xs flex-shrink-0"
          >
            {getStatusLabel(voice.status)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-4 pt-0 space-y-2">
        {/* Preview Button - Prominent */}
        {voice.status === 'ready' && (
          <Button
            data-testid={`button-preview-${voice.id}`}
            variant="outline"
            size="sm"
            onClick={() => onPreview(voice.id)}
            disabled={isPreviewing}
            className="w-full h-9 font-medium"
          >
            {isPreviewing ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 mr-2" />
                Preview
              </>
            )}
          </Button>
        )}

        {/* Action Buttons Row */}
        <div className="flex gap-2">
          {!voice.isActive && voice.status === 'ready' && (
            <Button
              data-testid={`button-activate-${voice.id}`}
              variant="secondary"
              size="sm"
              onClick={() => onActivate(voice.id)}
              disabled={isActivating}
              className="flex-1 h-8 text-xs"
            >
              <Check className="w-3 h-3 mr-1" />
              Set Default
            </Button>
          )}
          
          {canDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  data-testid={`button-delete-${voice.id}`}
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Voice Model</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{voice.name}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(voice.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function VoiceModels() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importName, setImportName] = useState("");
  const [previewingVoiceId, setPreviewingVoiceId] = useState<string | null>(null);
  const [previewText, setPreviewText] = useState(PREVIEW_TEXT);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);

  const { data: voiceModels = [], isLoading } = useQuery<VoiceModel[]>({
    queryKey: ["/api/voices"],
  });

  const activateVoiceMutation = useMutation({
    mutationFn: async (voiceId: string) => {
      const res = await apiRequest("PATCH", `/api/voices/${voiceId}/activate`);
      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Failed to activate voice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voices"] });
      toast({
        title: "Voice activated",
        description: "Voice model has been set as default",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to activate voice",
        variant: "destructive",
      });
    },
  });

  const deleteVoiceMutation = useMutation({
    mutationFn: async (voiceId: string) => {
      const res = await apiRequest("DELETE", `/api/voices/${voiceId}`);
      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Failed to delete voice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voices"] });
      toast({
        title: "Voice deleted",
        description: "Voice model has been removed",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete voice",
        variant: "destructive",
      });
    },
  });

  const importVoiceMutation = useMutation({
    mutationFn: async () => {
      if (!importFile || !importName) {
        throw new Error("Please provide a file and name");
      }

      const formData = new FormData();
      formData.append("file", importFile);
      formData.append("name", importName);

      const res = await fetch("/api/voices/import", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Failed to import voice");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voices"] });
      toast({
        title: "Voice imported",
        description: "Voice model has been imported successfully",
      });
      setImportDialogOpen(false);
      setImportFile(null);
      setImportName("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to import voice",
        variant: "destructive",
      });
    },
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePreview = async (voiceId: string) => {
    // If already playing this voice, pause it
    if (previewingVoiceId === voiceId) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      window.speechSynthesis.cancel();
      setPreviewingVoiceId(null);
      return;
    }

    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    window.speechSynthesis.cancel();

    setPreviewingVoiceId(voiceId);
    
    try {
      const voice = voiceModels.find(v => v.id === voiceId);
      
      // For ALL voices (including trained), use TTS service to generate speech with the model
      const response = await apiRequest('POST', '/api/tts-generate', {
        text: previewText,
        voiceId: voiceId,
      });

      const data = await response.json();

      if (data.method === 'browser' || !data.audioUrl) {
        // Fallback to browser TTS
        const utterance = new SpeechSynthesisUtterance(previewText);
        const voices = window.speechSynthesis.getVoices();
        const browserVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
        if (browserVoice) utterance.voice = browserVoice;
        
        utterance.onend = () => setPreviewingVoiceId(null);
        utterance.onerror = () => setPreviewingVoiceId(null);
        
        window.speechSynthesis.speak(utterance);
      } else if (data.audioUrl) {
        const audio = new Audio(data.audioUrl);
        audioRef.current = audio;
        
        audio.onended = () => {
          setPreviewingVoiceId(null);
          audioRef.current = null;
        };
        
        audio.onerror = () => {
          setPreviewingVoiceId(null);
          audioRef.current = null;
          toast({
            title: "Preview failed",
            description: "Could not play voice",
            variant: "destructive",
          });
        };
        
        await audio.play();
      }
    } catch (error) {
      console.error('Preview error:', error);
      setPreviewingVoiceId(null);
      audioRef.current = null;
      toast({
        title: "Preview failed",
        description: "Could not preview this voice",
        variant: "destructive",
      });
    }
  };

  const handleImport = () => {
    importVoiceMutation.mutate();
  };

  const trainedVoices = voiceModels.filter(v => v.type === 'trained');
  const builtinVoices = voiceModels.filter(v => v.type === 'builtin');
  const importedVoices = voiceModels.filter(v => v.type === 'imported');

  return (
    <div className="min-h-screen bg-background">
      <CompactHeader title="Voice Models" />

      <main className="max-w-6xl mx-auto px-3 py-4 sm:px-4 space-y-5">
        {/* Action Bar */}
        <div className="flex flex-wrap gap-2">
          <Button
            data-testid="button-train-voice"
            onClick={() => setLocation("/voice/voice-training")}
            size="sm"
            className="gap-2"
          >
            <Mic className="w-4 h-4" />
            Train New Voice
          </Button>
          
          <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
            <DialogTrigger asChild>
              <Button
                data-testid="button-import-voice"
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Upload className="w-4 h-4" />
                Import Voice
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Voice Model</DialogTitle>
                <DialogDescription>
                  Upload a pre-trained voice model file
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="voice-name">Voice Name</Label>
                  <Input
                    id="voice-name"
                    data-testid="input-import-name"
                    placeholder="My Custom Voice"
                    value={importName}
                    onChange={(e) => setImportName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="voice-file">Voice Model File</Label>
                  <Input
                    id="voice-file"
                    data-testid="input-import-file"
                    type="file"
                    accept=".pth,.pt,.onnx,.bin"
                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  />
                </div>
                <Button
                  data-testid="button-import-submit"
                  onClick={handleImport}
                  disabled={!importFile || !importName || importVoiceMutation.isPending}
                  className="w-full"
                >
                  {importVoiceMutation.isPending ? "Importing..." : "Import Voice"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Button
            data-testid="button-preview-settings"
            variant="ghost"
            size="sm"
            className="gap-2 ml-auto"
            onClick={() => setPreviewDialogOpen(true)}
          >
            <PlayCircle className="w-4 h-4" />
            Preview Settings
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <>
            {/* Built-in Voices */}
            {builtinVoices.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <h2 className="text-sm font-semibold">Built-in Voices</h2>
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {builtinVoices.length}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {builtinVoices.map((voice) => (
                    <VoiceCard
                      key={voice.id}
                      voice={voice}
                      onActivate={(id) => activateVoiceMutation.mutate(id)}
                      onDelete={(id) => deleteVoiceMutation.mutate(id)}
                      onPreview={handlePreview}
                      isActivating={activateVoiceMutation.isPending}
                      isDeleting={deleteVoiceMutation.isPending}
                      isPreviewing={previewingVoiceId === voice.id}
                      canDelete={false}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* My Trained Voices */}
            {trainedVoices.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <Mic className="w-4 h-4 text-primary" />
                  <h2 className="text-sm font-semibold">My Trained Voices</h2>
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {trainedVoices.length}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {trainedVoices.map((voice) => (
                    <VoiceCard
                      key={voice.id}
                      voice={voice}
                      onActivate={(id) => activateVoiceMutation.mutate(id)}
                      onDelete={(id) => deleteVoiceMutation.mutate(id)}
                      onPreview={handlePreview}
                      isActivating={activateVoiceMutation.isPending}
                      isDeleting={deleteVoiceMutation.isPending}
                      isPreviewing={previewingVoiceId === voice.id}
                      canDelete={true}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Imported Voices */}
            {importedVoices.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <Download className="w-4 h-4 text-primary" />
                  <h2 className="text-sm font-semibold">Imported Voices</h2>
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {importedVoices.length}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {importedVoices.map((voice) => (
                    <VoiceCard
                      key={voice.id}
                      voice={voice}
                      onActivate={(id) => activateVoiceMutation.mutate(id)}
                      onDelete={(id) => deleteVoiceMutation.mutate(id)}
                      onPreview={handlePreview}
                      isActivating={activateVoiceMutation.isPending}
                      isDeleting={deleteVoiceMutation.isPending}
                      isPreviewing={previewingVoiceId === voice.id}
                      canDelete={true}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {trainedVoices.length === 0 && importedVoices.length === 0 && builtinVoices.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mic className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">No Voice Models Yet</h3>
                  <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
                    Train your own voice or import a pre-trained model to create personalized reading experiences
                  </p>
                  <Button
                    data-testid="button-train-first"
                    onClick={() => setLocation("/voice/voice-training")}
                    size="default"
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    Train Your First Voice
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </main>

      {/* Preview Settings Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Preview Settings</DialogTitle>
            <DialogDescription>
              Customize the text used for voice previews
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="preview-text">Preview Text</Label>
              <Textarea
                id="preview-text"
                value={previewText}
                onChange={(e) => setPreviewText(e.target.value)}
                placeholder="Enter text for voice preview..."
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                This text will be used when previewing voices
              </p>
            </div>
            <Button
              onClick={() => setPreviewDialogOpen(false)}
              className="w-full"
            >
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
