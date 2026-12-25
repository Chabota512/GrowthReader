
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Globe, Copy, Check } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  source?: "book" | "external";
  timestamp?: number;
  bookReferences?: string[];
}

function formatTimestamp(timestamp?: number): string {
  if (!timestamp) return "";
  
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function ChatMessage({ 
  role, 
  content, 
  source, 
  timestamp,
  bookReferences
}: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = role === "user";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      data-testid={`message-${role}`}
      className={`flex items-start gap-3 group animate-in fade-in slide-in-from-bottom-4 duration-300 ${
        isUser ? "flex-row-reverse" : ""
      }`}
    >
      {/* Message Content */}
      <div className={`flex-1 max-w-3xl ${isUser ? "flex flex-col items-end" : ""}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-muted/50 backdrop-blur-sm text-foreground"
          }`}
        >
          {!isUser && source && (
            <Badge
              variant="secondary"
              className="mb-1.5 text-[10px] font-medium"
              data-testid={`badge-source-${source}`}
            >
              {source === "book" ? (
                <>
                  <BookOpen className="w-3 h-3 mr-1" />
                  From book
                </>
              ) : (
                <>
                  <Globe className="w-3 h-3 mr-1" />
                  External knowledge
                </>
              )}
            </Badge>
          )}
          
          {isUser ? (
            <div className="text-xs leading-relaxed whitespace-pre-wrap">
              {content}
            </div>
          ) : (
            <div className="prose prose-sm max-w-none dark:prose-invert prose-p:leading-relaxed prose-p:my-1.5 prose-headings:my-2 prose-headings:font-semibold prose-ul:my-1.5 prose-ol:my-1.5 prose-li:my-0.5 prose-code:text-[10px] prose-code:bg-background/50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none prose-pre:my-2 prose-pre:bg-background prose-pre:border prose-blockquote:border-l-primary prose-blockquote:bg-background/30 prose-blockquote:my-2 prose-strong:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline ? (
                      <pre className="bg-background border rounded-lg p-3 overflow-x-auto my-3">
                        <code className={`${className} text-xs font-mono block`} {...props}>
                          {children}
                        </code>
                      </pre>
                    ) : (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  },
                  p({ children }) {
                    return <p className="text-xs leading-relaxed">{children}</p>;
                  },
                  ul({ children }) {
                    return <ul className="list-disc pl-4 space-y-1">{children}</ul>;
                  },
                  ol({ children }) {
                    return <ol className="list-decimal pl-4 space-y-1">{children}</ol>;
                  },
                  li({ children }) {
                    return <li className="text-xs">{children}</li>;
                  },
                  h1({ children }) {
                    return <h1 className="text-base font-bold mt-3 mb-1.5">{children}</h1>;
                  },
                  h2({ children }) {
                    return <h2 className="text-sm font-bold mt-2 mb-1.5">{children}</h2>;
                  },
                  h3({ children }) {
                    return <h3 className="text-xs font-semibold mt-2 mb-1">{children}</h3>;
                  },
                  blockquote({ children }) {
                    return <blockquote className="border-l-4 pl-4 italic">{children}</blockquote>;
                  },
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          )}
          
          {/* Book References */}
          {!isUser && bookReferences && bookReferences.length > 0 && (
            <div className="mt-3 pt-3 border-t border-border/50">
              <p className="text-[10px] font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                <BookOpen className="w-3 h-3" />
                Referenced from the chapter:
              </p>
              <div className="space-y-2">
                {bookReferences.map((ref, idx) => (
                  <p key={idx} className="text-xs italic text-muted-foreground pl-3 border-l-2 border-primary/30">
                    "{ref}"
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Message Actions */}
        <div className={`flex items-center gap-2 mt-1.5 px-2 ${isUser ? "flex-row-reverse" : ""}`}>
          {timestamp && (
            <p className="text-xs text-muted-foreground/60 opacity-0 group-hover:opacity-100 transition-opacity">
              {formatTimestamp(timestamp)}
            </p>
          )}
          
          {!isUser && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
