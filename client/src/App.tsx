import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Reader from "@/pages/Reader";
import Library from "@/pages/Library";
import Notes from "@/pages/Notes";
import Highlights from "@/pages/Highlights";
import Flashcards from "@/pages/Flashcards";
import AIChat from "@/pages/AIChat";
import Settings from "@/pages/Settings";
import Glossary from "@/pages/Glossary";
import Insights from "@/pages/Insights";
import Tools from "@/pages/Tools";
import VoiceModels from "@/pages/VoiceModels";
import VoiceTraining from "@/pages/VoiceTraining";
import Chapter1Doables from "@/pages/Chapter1Doables";
import Chapters from "@/pages/Chapters";
import AllTools from "@/pages/AllTools";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/chapters/:chapterId/tools" component={Tools} />
      <Route path="/chapters/:chapterId/doables" component={Chapter1Doables} />
      <Route path="/all-tools" component={AllTools} />
      <Route path="/chapters/:chapterId/insights" component={Insights} />
      <Route path="/chapters" component={Chapters} />
      <Route path="/reader" component={Reader} />
      <Route path="/library" component={Library} />
      <Route path="/notes" component={Notes} />
      <Route path="/highlights" component={Highlights} />
      <Route path="/flashcards" component={Flashcards} />
      <Route path="/ai-chat" component={AIChat} />
      <Route path="/settings" component={Settings} />
      <Route path="/glossary" component={Glossary} />
      <Route path="/insights" component={Insights} />
      <Route path="/tools" component={Tools} />
      <Route path="/voices" component={VoiceModels} />
      <Route path="/voice-training" component={VoiceTraining} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              <AppSidebar />
              <div className="flex flex-col flex-1">
                <main className="flex-1 overflow-auto">
                  <Router />
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}