import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import CompactHeader from "@/components/CompactHeader";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Wrench, Save, CheckSquare, FileText, BookOpen, ClipboardList, ChevronLeft } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { PracticalTool, LegacyPracticalTool } from "@shared/chapterContent";
import { PracticalToolWorkspace } from "@/components/tools/PracticalToolWorkspace";

export default function Tools() {
  const [, params] = useRoute("/chapters/:chapterId/tools");
  const chapterId = params?.chapterId || "ch1";
  const { toast } = useToast();

  const { data: tools, isLoading } = useQuery<PracticalTool[]>({
    queryKey: ["/api/chapters", chapterId, "tools"],
  });

  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [toolResponses, setToolResponses] = useState<Record<string, string | boolean>>({});

  const { data: savedResponse } = useQuery<{ responses: Record<string, string | boolean> }>({
    queryKey: ["/api/chapters", chapterId, "tools", activeToolId, "response"],
    enabled: !!activeToolId,
  });

  const saveMutation = useMutation({
    mutationFn: async (data: { responses: Record<string, string | boolean> }) => {
      if (!activeToolId) throw new Error("No active tool");
      return apiRequest(
        "POST",
        `/api/chapters/${chapterId}/tools/${activeToolId}/response`,
        data
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/chapters", chapterId, "tools", activeToolId, "response"],
      });
      toast({
        title: "Saved!",
        description: "Your responses have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save your responses. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSelectTool = (toolId: string) => {
    setActiveToolId(toolId);
    setToolResponses({});
  };

  const handleSave = () => {
    saveMutation.mutate({ responses: toolResponses });
  };

  const getToolIcon = (type: string) => {
    switch (type) {
      case "exercise": return BookOpen;
      case "worksheet": return FileText;
      case "journal": return ClipboardList;
      case "checklist": return CheckSquare;
      default: return Wrench;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <CompactHeader title="Practical Tools" backTo={`/chapters/${chapterId}/hub`} />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading tools...</p>
        </div>
      </div>
    );
  }

  if (!tools || tools.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <CompactHeader title="Practical Tools" backTo={`/chapters/${chapterId}/hub`} />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Tools not available yet</p>
        </div>
      </div>
    );
  }

  const activeTool = tools.find((t) => t.id === activeToolId);
  
  // Check if active tool is an interactive workspace tool
  const isInteractiveTool = activeTool && !('content' in activeTool);

  // If an interactive tool is selected, render full-screen workspace
  if (isInteractiveTool) {
    return (
      <div className="h-screen bg-background flex flex-col overflow-hidden">
        <PracticalToolWorkspace 
          tool={activeTool} 
          chapterId={chapterId}
          onBack={() => setActiveToolId(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <CompactHeader title="Practical Tools" backTo={`/chapters/${chapterId}/hub`} />

      {/* Desktop Two-Panel Layout */}
      <div className="hidden lg:flex flex-1 gap-3 px-3 py-3 overflow-hidden">
        {/* Left Sidebar - Tools List */}
        <div className="w-56">
          <ScrollArea className="h-full">
            <div className="pr-2">
              <div className="section-header">TOOLS</div>
              <div className="compact-list">
                {tools.map((tool) => {
                  const Icon = getToolIcon(tool.type);
                  const isActive = tool.id === activeToolId;
                  return (
                    <div
                      key={tool.id}
                      data-testid={`card-tool-${tool.id}`}
                      onClick={() => handleSelectTool(tool.id)}
                      className={`compact-card rounded-md cursor-pointer transition-all duration-200 ${
                        isActive ? "bg-secondary shadow-sm" : "bg-card hover-elevate"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="text-xs font-medium flex-1 truncate">{tool.title}</span>
                        <Badge variant="secondary" className="text-xs h-5 px-1.5">{tool.type}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </ScrollArea>
        </div>

        {/* Right Panel - Active Tool (Legacy) */}
        <div className="flex-1">
          <ScrollArea className="h-full">
            <div className="pl-2">
              {!activeTool ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-2">
                    <Wrench className="w-8 h-8 text-muted-foreground mx-auto" />
                    <p className="text-xs text-muted-foreground">Select a tool from the list to get started</p>
                  </div>
                </div>
              ) : (
                <Card data-testid="card-active-tool" className="shadow-sm">
                  <CardHeader className="compact-card pb-2">
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle className="text-sm">{activeTool.title}</CardTitle>
                      <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{activeTool.type}</Badge>
                    </div>
                    <CardDescription className="text-xs">{activeTool.description}</CardDescription>
                    {('content' in activeTool) && activeTool.content.instructions && (
                      <p className="text-xs text-muted-foreground mt-1.5 border-l-2 border-primary pl-2">
                        {activeTool.content.instructions}
                      </p>
                    )}
                  </CardHeader>
                  <CardContent className="compact-card pt-0 space-y-2">
                    {('content' in activeTool) && activeTool.content.worksheetFields?.map((field) => (
                      <div key={field.id} className="space-y-0.5">
                        <label className="text-xs font-medium" htmlFor={field.id}>
                          {field.label}
                        </label>
                        {field.type === "textarea" ? (
                          <Textarea
                            id={field.id}
                            data-testid={`input-${field.id}`}
                            placeholder={field.placeholder}
                            value={String((toolResponses[field.id] as string) || savedResponse?.responses[field.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            rows={3}
                            className="text-xs"
                          />
                        ) : field.type === "date" ? (
                          <Input
                            id={field.id}
                            data-testid={`input-${field.id}`}
                            type="date"
                            value={String((toolResponses[field.id] as string) || savedResponse?.responses[field.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            className="text-xs"
                          />
                        ) : (
                          <Input
                            id={field.id}
                            data-testid={`input-${field.id}`}
                            placeholder={field.placeholder}
                            value={String((toolResponses[field.id] as string) || savedResponse?.responses[field.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            className="text-xs"
                          />
                        )}
                      </div>
                    ))}

                    {('content' in activeTool) && activeTool.content.questions?.map((question) => (
                      <div key={question.id} className="space-y-0.5">
                        <label className="text-xs font-medium" htmlFor={question.id}>
                          {question.question}
                        </label>
                        {question.type === "textarea" ? (
                          <Textarea
                            id={question.id}
                            data-testid={`input-${question.id}`}
                            placeholder={question.placeholder}
                            value={String((toolResponses[question.id] as string) || savedResponse?.responses[question.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [question.id]: e.target.value,
                              }))
                            }
                            rows={3}
                            className="text-xs"
                          />
                        ) : (
                          <Input
                            id={question.id}
                            data-testid={`input-${question.id}`}
                            type={question.type}
                            placeholder={question.placeholder}
                            value={String((toolResponses[question.id] as string) || savedResponse?.responses[question.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [question.id]: e.target.value,
                              }))
                            }
                            className="text-xs"
                          />
                        )}
                      </div>
                    ))}

                    {('content' in activeTool) && activeTool.content.checklistItems?.map((item) => (
                      <div key={item.id} className="flex items-start gap-1.5">
                        <Checkbox
                          id={item.id}
                          data-testid={`checkbox-${item.id}`}
                          checked={(toolResponses[item.id] as boolean) ?? savedResponse?.responses[item.id] ?? item.completed}
                          onCheckedChange={(checked) =>
                            setToolResponses((prev) => ({
                              ...prev,
                              [item.id]: checked === true,
                            }))
                          }
                          className="mt-0.5"
                        />
                        <label
                          htmlFor={item.id}
                          className="text-xs leading-snug cursor-pointer"
                        >
                          {item.text}
                        </label>
                      </div>
                    ))}

                    <div className="flex justify-end pt-1.5">
                      <Button
                        data-testid="button-save-tool"
                        onClick={handleSave}
                        disabled={saveMutation.isPending}
                        size="sm"
                        className="gap-1.5"
                      >
                        <Save className="w-3 h-3" />
                        {saveMutation.isPending ? "Saving..." : "Save"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="px-3 py-3">
            {!activeTool ? (
              <div className="space-y-2">
                <div className="section-header">TOOLS</div>
                <div className="compact-list">
                  {tools.map((tool) => {
                    const Icon = getToolIcon(tool.type);
                    return (
                      <div
                        key={tool.id}
                        data-testid={`card-tool-${tool.id}`}
                        onClick={() => handleSelectTool(tool.id)}
                        className="compact-card rounded-md cursor-pointer hover-elevate bg-card"
                      >
                        <div className="flex items-start gap-2">
                          <Icon className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium mb-0.5">{tool.title}</div>
                            <p className="text-xs text-muted-foreground leading-tight">{tool.description}</p>
                          </div>
                          <Badge variant="secondary" className="text-xs h-5 px-1.5 shrink-0">{tool.type}</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Button
                  data-testid="button-back-to-tools"
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveToolId(null)}
                  className="gap-1.5"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Back
                </Button>

                <Card data-testid="card-active-tool" className="shadow-sm">
                  <CardHeader className="compact-card pb-2">
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle className="text-sm">{activeTool.title}</CardTitle>
                      <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{activeTool.type}</Badge>
                    </div>
                    <CardDescription className="text-xs">{activeTool.description}</CardDescription>
                    {activeTool.content.instructions && (
                      <p className="text-xs text-muted-foreground mt-1.5 border-l-2 border-primary pl-2">
                        {activeTool.content.instructions}
                      </p>
                    )}
                  </CardHeader>
                  <CardContent className="compact-card pt-0 space-y-2">
                    {activeTool.content.worksheetFields?.map((field) => (
                      <div key={field.id} className="space-y-0.5">
                        <label className="text-xs font-medium" htmlFor={field.id}>
                          {field.label}
                        </label>
                        {field.type === "textarea" ? (
                          <Textarea
                            id={field.id}
                            data-testid={`input-${field.id}`}
                            placeholder={field.placeholder}
                            value={String((toolResponses[field.id] as string) || savedResponse?.responses[field.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            rows={3}
                            className="text-xs"
                          />
                        ) : field.type === "date" ? (
                          <Input
                            id={field.id}
                            data-testid={`input-${field.id}`}
                            type="date"
                            value={String((toolResponses[field.id] as string) || savedResponse?.responses[field.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            className="text-xs"
                          />
                        ) : (
                          <Input
                            id={field.id}
                            data-testid={`input-${field.id}`}
                            placeholder={field.placeholder}
                            value={String((toolResponses[field.id] as string) || savedResponse?.responses[field.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [field.id]: e.target.value,
                              }))
                            }
                            className="text-xs"
                          />
                        )}
                      </div>
                    ))}

                    {('content' in activeTool) && activeTool.content.questions?.map((question) => (
                      <div key={question.id} className="space-y-0.5">
                        <label className="text-xs font-medium" htmlFor={question.id}>
                          {question.question}
                        </label>
                        {question.type === "textarea" ? (
                          <Textarea
                            id={question.id}
                            data-testid={`input-${question.id}`}
                            placeholder={question.placeholder}
                            value={String((toolResponses[question.id] as string) || savedResponse?.responses[question.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [question.id]: e.target.value,
                              }))
                            }
                            rows={3}
                            className="text-xs"
                          />
                        ) : (
                          <Input
                            id={question.id}
                            data-testid={`input-${question.id}`}
                            type={question.type}
                            placeholder={question.placeholder}
                            value={String((toolResponses[question.id] as string) || savedResponse?.responses[question.id] || "")}
                            onChange={(e) =>
                              setToolResponses((prev) => ({
                                ...prev,
                                [question.id]: e.target.value,
                              }))
                            }
                            className="text-xs"
                          />
                        )}
                      </div>
                    ))}

                    {('content' in activeTool) && activeTool.content.checklistItems?.map((item) => (
                      <div key={item.id} className="flex items-start gap-1.5">
                        <Checkbox
                          id={item.id}
                          data-testid={`checkbox-${item.id}`}
                          checked={(toolResponses[item.id] as boolean) ?? savedResponse?.responses[item.id] ?? item.completed}
                          onCheckedChange={(checked) =>
                            setToolResponses((prev) => ({
                              ...prev,
                              [item.id]: checked === true,
                            }))
                          }
                          className="mt-0.5"
                        />
                        <label
                          htmlFor={item.id}
                          className="text-xs leading-snug cursor-pointer"
                        >
                          {item.text}
                        </label>
                      </div>
                    ))}

                    <div className="flex justify-end pt-1.5">
                      <Button
                        data-testid="button-save-tool"
                        onClick={handleSave}
                        disabled={saveMutation.isPending}
                        size="sm"
                        className="gap-1.5"
                      >
                        <Save className="w-3 h-3" />
                        {saveMutation.isPending ? "Saving..." : "Save"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
