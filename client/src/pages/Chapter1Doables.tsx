import { useState } from "react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import CompactHeader from "@/components/CompactHeader";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus } from "lucide-react";
import WantCard from "@/components/doables/WantCard";
import StoryExplorer from "@/components/doables/StoryExplorer";
import WantWorkspace from "@/components/doables/WantWorkspace";
import CreateWantDialog from "@/components/doables/CreateWantDialog";
import type { Want } from "@shared/schema";

export default function Chapter1Doables() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const [selectedWantId, setSelectedWantId] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // Show coming soon message for other chapters
  if (chapterId !== "ch1") {
    return (
      <div className="min-h-screen bg-background">
        <CompactHeader title={`Chapter ${chapterId?.replace('ch', '')} Practical Tools`}>
          <Link href="/chapters">
            <Button variant="ghost" size="icon" data-testid="button-back-chapters">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
        </CompactHeader>
        <main className="max-w-2xl mx-auto px-3 py-20 text-center">
          <h2 className="text-base font-semibold mb-2">Coming Soon</h2>
          <p className="text-sm text-muted-foreground">
            Practical tools for this chapter are being prepared
          </p>
          <Link href="/chapters">
            <Button variant="outline" className="mt-4" data-testid="button-back-from-coming-soon">
              Back to Chapters
            </Button>
          </Link>
        </main>
      </div>
    );
  }

  // Fetch wants
  const { data: wants = [], isLoading: wantsLoading } = useQuery<Want[]>({
    queryKey: ['/api/chapters', chapterId, 'wants'],
    queryFn: async () => {
      const response = await fetch(`/api/chapters/${chapterId}/wants`);
      if (!response.ok) throw new Error('Failed to fetch wants');
      return response.json();
    },
  });

  const selectedWant = wants.find(w => w.id === selectedWantId);

  // If a want is selected, show the workspace
  if (selectedWant) {
    return (
      <WantWorkspace
        want={selectedWant}
        onBack={() => setSelectedWantId(null)}
      />
    );
  }

  // Landing page with want gallery and Story Explorer
  return (
    <div className="min-h-screen bg-background">
      <CompactHeader title="Chapter 1: Desire - Practical Tools">
        <Link href="/chapters">
          <Button variant="ghost" size="icon" data-testid="button-back-chapters">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
      </CompactHeader>

      <main className="max-w-5xl mx-auto px-3 py-6 space-y-6">
        {/* Want Cards Gallery */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold">My Wants</h2>
            <Button
              size="sm"
              onClick={() => setShowCreateDialog(true)}
              data-testid="button-create-want"
            >
              <Plus className="w-4 h-4 mr-1" />
              New Want
            </Button>
          </div>

          {wantsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-48 bg-muted/30 rounded-md animate-pulse" />
              ))}
            </div>
          ) : wants.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-md">
              <p className="text-sm text-muted-foreground mb-3">
                You haven't defined your desire yet
              </p>
              <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-first-want">
                <Plus className="w-4 h-4 mr-1" />
                Create Your First Want
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {wants.map(want => (
                <WantCard
                  key={want.id}
                  want={want}
                  onClick={() => setSelectedWantId(want.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Story Explorer */}
        <section>
          <h2 className="text-base font-semibold mb-3">Inspirational Stories</h2>
          <StoryExplorer chapterId={chapterId || 'ch1'} />
        </section>
      </main>

      {/* Create Want Dialog */}
      <CreateWantDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        chapterId={chapterId || 'ch1'}
      />
    </div>
  );
}
