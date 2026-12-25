import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { useState } from "react";
import CompactHeader from "@/components/CompactHeader";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Lightbulb, Target, CheckCircle, ChevronDown, Sparkles } from "lucide-react";
import type { KeyInsight } from "@shared/chapterContent";

export default function Insights() {
  const [, params] = useRoute("/chapters/:chapterId/insights");
  const chapterId = params?.chapterId || "ch1";

  const [summaryOpen, setSummaryOpen] = useState(true);
  const [principlesOpen, setPrinciplesOpen] = useState(true);
  const [takeawaysOpen, setTakeawaysOpen] = useState(true);
  const [applicationsOpen, setApplicationsOpen] = useState(true);

  const { data: insights, isLoading } = useQuery<KeyInsight>({
    queryKey: ["/api/chapters", chapterId, "insights"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <CompactHeader title="Key Insights" backTo={`/chapters/${chapterId}/hub`} />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading insights...</p>
        </div>
      </div>
    );
  }

  if (!insights) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <CompactHeader title="Key Insights" backTo={`/chapters/${chapterId}/hub`} />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Insights not available yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <CompactHeader title="Key Insights" backTo={`/chapters/${chapterId}/hub`} />

      <ScrollArea className="flex-1">
        <div className="max-w-4xl mx-auto px-3 py-3 sm:px-4 sm:py-4 space-y-4">
          {/* Horizontal scrolling insight preview cards */}
          <div className="overflow-x-auto -mx-3 px-3 sm:-mx-4 sm:px-4 pb-2">
            <div className="flex gap-2 min-w-max">
              <Card className="flex-shrink-0 w-36 shadow-sm hover:shadow-md transition-all duration-200" data-testid="card-quick-insight-principles">
                <CardContent className="compact-card">
                  <div className="flex items-center gap-1 mb-0.5">
                    <Target className="w-3 h-3 text-primary" />
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase">PRINCIPLES</span>
                  </div>
                  <p className="text-sm font-medium leading-tight">{insights.principles.length} Core Truths</p>
                </CardContent>
              </Card>
              
              <Card className="flex-shrink-0 w-36 shadow-sm hover:shadow-md transition-all duration-200" data-testid="card-quick-insight-takeaways">
                <CardContent className="compact-card">
                  <div className="flex items-center gap-1 mb-0.5">
                    <CheckCircle className="w-3 h-3 text-primary" />
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase">TAKEAWAYS</span>
                  </div>
                  <p className="text-sm font-medium leading-tight">{insights.keyTakeaways.length} Key Lessons</p>
                </CardContent>
              </Card>
              
              <Card className="flex-shrink-0 w-36 shadow-sm hover:shadow-md transition-all duration-200" data-testid="card-quick-insight-actions">
                <CardContent className="compact-card">
                  <div className="flex items-center gap-1 mb-0.5">
                    <Sparkles className="w-3 h-3 text-primary" />
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase">ACTIONS</span>
                  </div>
                  <p className="text-sm font-medium leading-tight">{insights.practicalApplications.length} Applications</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Summary Card */}
          <Collapsible open={summaryOpen} onOpenChange={setSummaryOpen}>
            <Card data-testid="card-insights-summary" className="compact-card shadow-sm hover:shadow-md transition-all duration-200">
              <CollapsibleTrigger className="w-full" data-testid="button-toggle-summary">
                <CardHeader className="p-0 pb-2">
                  <CardTitle className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-left">{insights.title}</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 flex-shrink-0 ${summaryOpen ? 'rotate-180' : ''}`} />
                  </CardTitle>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="p-0 pt-2">
                  <CardDescription className="text-sm">
                    {insights.summary}
                  </CardDescription>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Section Header - Key Insights */}
          <div className="section-header" data-testid="text-section-key-insights">
            KEY INSIGHTS
          </div>

          {/* Core Principles */}
          <Collapsible open={principlesOpen} onOpenChange={setPrinciplesOpen}>
            <Card data-testid="card-principles" className="compact-card shadow-sm hover:shadow-md transition-all duration-200">
              <CollapsibleTrigger className="w-full" data-testid="button-toggle-principles">
                <CardHeader className="p-0 pb-2">
                  <CardTitle className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-primary" />
                      Core Principles
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${principlesOpen ? 'rotate-180' : ''}`} />
                  </CardTitle>
                  <CardDescription className="text-xs text-left">
                    Fundamental truths from this chapter
                  </CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="p-0 pt-2">
                  <ul className="compact-list">
                    {insights.principles.map((principle, index) => (
                      <li
                        key={index}
                        data-testid={`text-principle-${index}`}
                        className="flex gap-2"
                      >
                        <Badge variant="outline" className="flex-shrink-0 h-5 text-xs">
                          {index + 1}
                        </Badge>
                        <span className="text-sm text-foreground leading-normal">
                          {principle}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Key Takeaways */}
          <Collapsible open={takeawaysOpen} onOpenChange={setTakeawaysOpen}>
            <Card data-testid="card-takeaways" className="shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.01]">
              <CollapsibleTrigger className="w-full" data-testid="button-toggle-takeaways">
                <CardHeader className="p-4">
                  <CardTitle className="flex items-center justify-between gap-2 text-base">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                      Key Takeaways
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${takeawaysOpen ? 'rotate-180' : ''}`} />
                  </CardTitle>
                  <CardDescription className="text-sm text-left">
                    Important lessons and stories from this chapter
                  </CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="p-4 pt-0">
                  <ul className="space-y-2">
                    {insights.keyTakeaways.map((takeaway, index) => (
                      <li
                        key={index}
                        data-testid={`text-takeaway-${index}`}
                        className="flex gap-2"
                      >
                        <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground leading-normal">
                          {takeaway}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Section Header - Practical Guidance */}
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider" data-testid="text-section-practical-guidance">
            PRACTICAL GUIDANCE
          </div>

          {/* Practical Applications */}
          <Collapsible open={applicationsOpen} onOpenChange={setApplicationsOpen}>
            <Card data-testid="card-applications" className="shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.01]">
              <CollapsibleTrigger className="w-full" data-testid="button-toggle-applications">
                <CardHeader className="p-4">
                  <CardTitle className="flex items-center justify-between gap-2 text-base">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      Practical Applications
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${applicationsOpen ? 'rotate-180' : ''}`} />
                  </CardTitle>
                  <CardDescription className="text-sm text-left">
                    How to apply these insights in your life
                  </CardDescription>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="p-4 pt-0">
                  <ul className="space-y-2">
                    {insights.practicalApplications.map((application, index) => (
                      <li
                        key={index}
                        data-testid={`text-application-${index}`}
                        className="flex gap-2"
                      >
                        <Badge variant="secondary" className="flex-shrink-0 h-5 text-xs">
                          {index + 1}
                        </Badge>
                        <span className="text-sm text-foreground leading-normal">
                          {application}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>
        </div>
      </ScrollArea>
    </div>
  );
}
