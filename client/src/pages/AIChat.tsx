
import { useState, useEffect, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import CompactHeader from "@/components/CompactHeader";
import ChatMessage from "@/components/ChatMessage";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Loader2, Trash2, MoreVertical, Sparkles, StopCircle, History, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { thinkAndGrowRichChapters } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: "book" | "external";
  timestamp?: number;
  bookReferences?: string[];
}

export default function AIChat() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const chapterId = params.get("chapter") || "ch1";
  
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
  const [showFollowUps, setShowFollowUps] = useState(false);
  const [isFollowUpExpanded, setIsFollowUpExpanded] = useState(false);
  const followUpTimerRef = useRef<NodeJS.Timeout | null>(null);
  const expandTimerRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const currentChapter = thinkAndGrowRichChapters.find(ch => ch.id === chapterId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Auto-hide follow-up questions after 5 seconds
  useEffect(() => {
    if (followUpQuestions.length > 0) {
      setShowFollowUps(true);
      setIsFollowUpExpanded(true);
      
      // Clear any existing timers
      if (followUpTimerRef.current) {
        clearTimeout(followUpTimerRef.current);
      }
      
      // Start collapsing after 5 seconds
      followUpTimerRef.current = setTimeout(() => {
        setIsFollowUpExpanded(false);
        // Then hide completely after animation finishes
        setTimeout(() => setShowFollowUps(false), 800);
      }, 5000);
    }
    
    return () => {
      if (followUpTimerRef.current) {
        clearTimeout(followUpTimerRef.current);
      }
    };
  }, [followUpQuestions]);

  // Auto-collapse when manually expanded after 12 seconds
  useEffect(() => {
    if (isFollowUpExpanded && showFollowUps) {
      if (expandTimerRef.current) {
        clearTimeout(expandTimerRef.current);
      }
      
      expandTimerRef.current = setTimeout(() => {
        setIsFollowUpExpanded(false);
        setTimeout(() => setShowFollowUps(false), 800);
      }, 12000);
    }
    
    return () => {
      if (expandTimerRef.current) {
        clearTimeout(expandTimerRef.current);
      }
    };
  }, [isFollowUpExpanded, showFollowUps]);

  const handleToggleFollowUps = () => {
    if (!showFollowUps) {
      setShowFollowUps(true);
      setTimeout(() => setIsFollowUpExpanded(true), 50);
    } else {
      setIsFollowUpExpanded(!isFollowUpExpanded);
    }
  };

  const { data: conversation, isLoading: conversationLoading, error: conversationError } = useQuery({
    queryKey: ["/api/conversations", chapterId],
    queryFn: async () => {
      const res = await fetch(`/api/conversations/${chapterId}`);
      if (!res.ok) throw new Error("Failed to load conversation");
      return res.json();
    },
  });

  const { data: allConversations = [] } = useQuery({
    queryKey: ["/api/conversations"],
    queryFn: async () => {
      const res = await fetch("/api/conversations");
      if (!res.ok) throw new Error("Failed to load conversations");
      return res.json();
    },
  });

  useEffect(() => {
    setMessages([]);
    setIsTyping(false);
    
    if (conversationError) {
      setMessages([
        {
          id: "error",
          role: "assistant",
          content: "Sorry, I couldn't load the conversation history. Please try refreshing the page.",
          source: "book",
          timestamp: Date.now(),
        },
      ]);
    } else if (conversation?.messages) {
      if (conversation.messages.length > 0) {
        setMessages(conversation.messages);
      }
    }
  }, [conversation, chapterId, conversationError]);

  const sendMessageMutation = useMutation({
    mutationFn: async ({ message, chapterId }: { message: string; chapterId: string }) => {
      const res = await fetch(`/api/conversations/${chapterId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: message, useExternalKnowledge: false }),
      });
      if (!res.ok) throw new Error("Failed to get AI response");
      return res.json();
    },
    onSuccess: (data) => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: data.aiResponse.content,
          source: data.aiResponse.source,
          timestamp: Date.now(),
          bookReferences: data.aiResponse.bookReferences,
        },
      ]);
      // Update follow-up questions
      setFollowUpQuestions(data.aiResponse.followUpQuestions || []);
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", chapterId] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
    onError: () => {
      setIsTyping(false);
      toast({
        title: "Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSend = (message?: string) => {
    const messageToSend = message || inputValue;
    if (!messageToSend.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageToSend,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);
    sendMessageMutation.mutate({ message: messageToSend, chapterId });
    setInputValue("");
    
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleFollowUpClick = (question: string) => {
    handleSend(question);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px';
  };

  const clearConversationMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/conversations/${chapterId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to clear conversation");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", chapterId] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      toast({
        title: "Conversation cleared",
        description: "Your conversation has been reset.",
      });
      setShowClearDialog(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear conversation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleChapterChange = (newChapterId: string) => {
    setLocation(`/ai-chat?chapter=${newChapterId}`);
  };

  if (conversationLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <CompactHeader title="AI Chat" />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  const hasMessages = messages.length > 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <CompactHeader title="AI Chat" />

      {/* Chapter Selector - More compact */}
      <div className="border-b bg-card/30 backdrop-blur-xl px-4 py-2.5 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <Select value={chapterId} onValueChange={handleChapterChange}>
            <SelectTrigger className="w-auto min-w-[200px] h-9 text-sm border-border/50" data-testid="select-chapter">
              <SelectValue placeholder="Select chapter" />
            </SelectTrigger>
            <SelectContent>
              {thinkAndGrowRichChapters.map((chapter) => (
                <SelectItem key={chapter.id} value={chapter.id}>
                  {chapter.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <div className="flex gap-2">
            <Sheet open={showHistory} onOpenChange={setShowHistory}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9" data-testid="button-show-history">
                  <History className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Conversation History</SheetTitle>
                  <SheetDescription>
                    View all your previous conversations
                  </SheetDescription>
                </SheetHeader>
                <div className="mt-6 space-y-3">
                  {allConversations.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No conversations yet. Start chatting to see your history here.
                    </p>
                  ) : (
                    allConversations.map((conv: any) => {
                      const firstUserMessage = conv.messages.find((m: any) => m.role === "user");
                      const chapter = thinkAndGrowRichChapters.find(ch => ch.id === conv.chapterId);
                      
                      if (!firstUserMessage || !chapter) return null;
                      
                      const maxMessageLength = 45;
                      const displayMessage = firstUserMessage.content.length > maxMessageLength
                        ? `${firstUserMessage.content.substring(0, maxMessageLength)}...`
                        : firstUserMessage.content;
                      
                      return (
                        <div
                          key={conv.chapterId}
                          className="cursor-pointer py-1 px-1 hover-elevate active-elevate-2 rounded transition-colors"
                          onClick={() => {
                            handleChapterChange(conv.chapterId);
                            setShowHistory(false);
                          }}
                          data-testid={`history-conversation-${conv.chapterId}`}
                        >
                          <p className="text-sm text-foreground/90">
                            {displayMessage} <span className="text-muted-foreground">~ {chapter.title}</span>
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </SheetContent>
            </Sheet>
            
            {hasMessages && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9" data-testid="button-conversation-menu">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => setShowClearDialog(true)}
                    data-testid="menu-item-clear-conversation"
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear conversation
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>

      {/* Messages Area - Improved spacing */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6 pb-40">
          {!hasMessages && !isTyping ? (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
              <h2 className="text-2xl font-semibold mb-2">
                {currentChapter?.title}
              </h2>
              <p className="text-muted-foreground mb-8 max-w-md text-sm">
                Ask questions, explore concepts, and get personalized insights from this chapter.
              </p>
              
              <div className="w-full max-w-xl">
                <p className="text-xs text-muted-foreground/70 mb-3">Suggested conversation starters</p>
                <div className="flex flex-col gap-2">
                  {[
                    "What are the key principles in this chapter?",
                    "How can I apply these concepts in my life?",
                    "Explain the main ideas in simple terms"
                  ].map((suggestion, idx) => (
                    <button
                      key={idx}
                      className="text-left px-3 py-2 text-sm rounded-lg border border-border/50 hover:border-border hover:bg-accent/30 transition-all"
                      onClick={() => handleSend(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  role={message.role}
                  content={message.content}
                  source={message.source}
                  timestamp={message.timestamp}
                  bookReferences={message.bookReferences}
                />
              ))}
              
              {isTyping && (
                <div className="flex items-start gap-3 animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-muted/50 backdrop-blur-sm">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0ms', animationDuration: '1s' }} />
                        <div className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '200ms', animationDuration: '1s' }} />
                        <div className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '400ms', animationDuration: '1s' }} />
                      </div>
                      <span className="text-xs text-muted-foreground">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Area - Floating and elegant */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background/95 to-transparent backdrop-blur-xl border-t z-20">
        <div className="max-w-4xl mx-auto p-4">
          {/* Follow-up Questions Dropup */}
          {followUpQuestions.length > 0 && showFollowUps && (
            <div 
              className={`mb-3 transition-all duration-700 ease-in-out ${
                isFollowUpExpanded 
                  ? 'opacity-100 translate-y-0 scale-100' 
                  : 'opacity-0 translate-y-3 scale-95 pointer-events-none'
              }`}
            >
              <div className="bg-card/80 backdrop-blur-sm rounded-xl border border-primary/10 p-3 shadow-md">
                <div className="flex flex-wrap gap-2">
                  {followUpQuestions.slice(0, 3).map((question, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      className="text-xs h-auto py-1.5 px-3 rounded-full border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all"
                      onClick={() => handleFollowUpClick(question)}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
          
          {/* Toggle button for follow-ups */}
          {followUpQuestions.length > 0 && (
            <div className="flex justify-center mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleToggleFollowUps}
                className="h-6 w-10 p-0 rounded-full hover:bg-primary/10 transition-all duration-300"
              >
                <ChevronUp 
                  className={`w-4 h-4 transition-transform duration-500 ease-in-out ${
                    isFollowUpExpanded && showFollowUps ? 'rotate-0' : 'rotate-180'
                  }`}
                />
              </Button>
            </div>
          )}
          
          <div className="relative bg-card rounded-2xl border shadow-lg transition-shadow hover:shadow-xl">
            <Textarea
              ref={textareaRef}
              data-testid="input-ai-chat"
              value={inputValue}
              onChange={handleTextareaChange}
              onKeyPress={handleKeyPress}
              placeholder={`Ask about ${currentChapter?.title || 'this chapter'}...`}
              className="resize-none min-h-[56px] max-h-[200px] pr-14 py-4 px-4 text-base border-0 bg-transparent focus-visible:ring-0 placeholder:text-muted-foreground/60"
              rows={1}
              disabled={sendMessageMutation.isPending || isTyping}
            />
            <div className="absolute right-2 bottom-2 flex items-center gap-2">
              <Button
                data-testid="button-send-message"
                onClick={() => handleSend()}
                size="icon"
                className="h-10 w-10 rounded-xl shadow-sm transition-all hover:scale-105 active:scale-95"
                disabled={!inputValue.trim() || sendMessageMutation.isPending || isTyping}
              >
                {sendMessageMutation.isPending || isTyping ? (
                  <StopCircle className="w-5 h-5" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground/60 text-center mt-2.5">
            Press <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono text-[10px]">Enter</kbd> to send • <kbd className="px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono text-[10px]">Shift + Enter</kbd> for new line
          </p>
        </div>
      </div>

      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent aria-describedby="clear-conversation-description">
          <AlertDialogHeader>
            <AlertDialogTitle>Clear conversation?</AlertDialogTitle>
            <AlertDialogDescription id="clear-conversation-description">
              This will permanently delete all messages in this conversation. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-clear">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => clearConversationMutation.mutate()}
              disabled={clearConversationMutation.isPending}
              data-testid="button-confirm-clear"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {clearConversationMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Clearing...
                </>
              ) : (
                "Clear conversation"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
