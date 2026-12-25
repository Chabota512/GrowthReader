import CompactHeader from "@/components/CompactHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Trash2 } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

export default function Settings() {

  return (
    <div className="min-h-screen bg-background">
      <CompactHeader title="Settings" />

      <main className="max-w-5xl mx-auto px-4 py-3 space-y-2">
        <Accordion type="single" collapsible className="space-y-2">
          <AccordionItem value="reading" className="border-none">
            <Card className="p-2.5 border-border/40">
              <AccordionTrigger
                data-testid="accordion-reading"
                className="p-0 hover:no-underline"
              >
                <h2 className="text-sm font-semibold">Reading Preferences</h2>
              </AccordionTrigger>
              <AccordionContent className="pt-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Theme</p>
                    <p className="text-xs text-muted-foreground">Choose your reading theme</p>
                  </div>
                  <ThemeToggle />
                </div>
              </AccordionContent>
            </Card>
          </AccordionItem>

          <AccordionItem value="data" className="border-none">
            <Card className="p-2.5 border-border/40">
              <AccordionTrigger
                data-testid="accordion-data"
                className="p-0 hover:no-underline"
              >
                <h2 className="text-sm font-semibold">Data Management</h2>
              </AccordionTrigger>
              <AccordionContent className="pt-2.5 space-y-2">
                <Button
                  data-testid="button-clear-progress"
                  variant="outline"
                  className="w-full justify-start h-8 text-xs"
                  size="sm"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-2" />
                  Clear Reading Progress
                </Button>
                <Button
                  data-testid="button-reset-all"
                  variant="outline"
                  className="w-full justify-start h-8 text-xs text-destructive hover:text-destructive"
                  size="sm"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-2" />
                  Reset All Data
                </Button>
              </AccordionContent>
            </Card>
          </AccordionItem>
        </Accordion>

        <Card className="p-2.5 border-border/40">
          <h3 className="font-semibold text-sm mb-1.5">About</h3>
          <p className="text-sm text-muted-foreground mb-1.5">
            Think and Grow Rich Interactive Reader v1.0.0
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Transform your reading experience with AI-powered insights and interactive learning tools.
          </p>
        </Card>
      </main>
    </div>
  );
}
