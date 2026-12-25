
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import CompactHeader from "@/components/CompactHeader";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Wrench, BookOpen, FileText, ClipboardList, CheckSquare } from "lucide-react";
import type { PracticalTool } from "@shared/chapterContent";
import { 
  chapter1Tools, 
  chapter2Tools, 
  chapter3Tools, 
  chapter4Tools, 
  chapter5Tools,
  chapter7Tools,
  chapter9Tools,
  chapter10Tools,
  chapter11Tools,
  chapter12Tools,
  chapter13Tools
} from "@shared/chapterContent";

const allToolsByChapter = [
  { chapterId: "ch1", title: "Chapter 1: Thoughts Are Things", tools: chapter1Tools },
  { chapterId: "ch2", title: "Chapter 2: Desire", tools: chapter2Tools },
  { chapterId: "ch3", title: "Chapter 3: Faith", tools: chapter3Tools },
  { chapterId: "ch4", title: "Chapter 4: Auto-Suggestion", tools: chapter4Tools },
  { chapterId: "ch5", title: "Chapter 5: Specialized Knowledge", tools: chapter5Tools },
  { chapterId: "ch7", title: "Chapter 7: Organized Planning", tools: chapter7Tools },
  { chapterId: "ch9", title: "Chapter 9: Persistence", tools: chapter9Tools },
  { chapterId: "ch10", title: "Chapter 10: Master Mind", tools: chapter10Tools },
  { chapterId: "ch11", title: "Chapter 11: Sex Transmutation", tools: chapter11Tools },
  { chapterId: "ch12", title: "Chapter 12: The Subconscious Mind", tools: chapter12Tools },
  { chapterId: "ch13", title: "Chapter 13: The Brain", tools: chapter13Tools },
];

export default function AllTools() {
  const getToolIcon = (type: string) => {
    switch (type) {
      case "exercise": return BookOpen;
      case "worksheet": return FileText;
      case "journal": return ClipboardList;
      case "checklist": return CheckSquare;
      default: return Wrench;
    }
  };

  const totalTools = allToolsByChapter.reduce((sum, chapter) => sum + chapter.tools.length, 0);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <CompactHeader title="All Practical Tools" backTo="/chapters" />

      <main className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="max-w-4xl mx-auto px-4 py-4 space-y-6">
            {/* Header */}
            <div className="space-y-2">
              <h2 className="text-lg font-semibold">Your Action Toolkit</h2>
              <p className="text-sm text-muted-foreground">
                {totalTools} practical tools to apply the principles you've learned
              </p>
            </div>

            {/* Tools by Chapter */}
            {allToolsByChapter.map((chapter) => (
              <div key={chapter.chapterId} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-primary">{chapter.title}</h3>
                  <Badge variant="secondary" className="text-xs">
                    {chapter.tools.length} {chapter.tools.length === 1 ? 'tool' : 'tools'}
                  </Badge>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {chapter.tools.map((tool) => {
                    const Icon = getToolIcon(tool.type);
                    return (
                      <Link key={tool.id} href={`/chapters/${chapter.chapterId}/tools`}>
                        <Card 
                          className="cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                          data-testid={`tool-card-${tool.id}`}
                        >
                          <CardHeader className="p-4">
                            <div className="flex items-start gap-3">
                              <Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                              <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex items-start justify-between gap-2">
                                  <CardTitle className="text-sm leading-tight">{tool.title}</CardTitle>
                                  <Badge variant="outline" className="text-xs shrink-0">
                                    {tool.type}
                                  </Badge>
                                </div>
                                <CardDescription className="text-xs line-clamp-2">
                                  {tool.description}
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            

            {/* Bottom spacing */}
            <div className="h-8" />
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}
