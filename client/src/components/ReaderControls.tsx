import { Button } from "@/components/ui/button";
import { List, Search, Bookmark, Settings2 } from "lucide-react";

interface ReaderControlsProps {
  onTocClick: () => void;
  onSearchClick: () => void;
  onBookmarkClick: () => void;
  onSettingsClick: () => void;
}

export default function ReaderControls({
  onTocClick,
  onSearchClick,
  onBookmarkClick,
  onSettingsClick,
}: ReaderControlsProps) {
  return (
    <div className="fixed bottom-20 left-0 right-0 flex justify-center p-4 pointer-events-none z-40">
      <div className="bg-card/95 backdrop-blur-sm border border-border rounded-2xl p-2 flex gap-2 pointer-events-auto shadow-lg">
        <Button
          data-testid="button-toc"
          variant="ghost"
          size="icon"
          onClick={onTocClick}
          className="rounded-xl"
        >
          <List className="w-5 h-5" />
        </Button>
        <Button
          data-testid="button-search"
          variant="ghost"
          size="icon"
          onClick={onSearchClick}
          className="rounded-xl"
        >
          <Search className="w-5 h-5" />
        </Button>
        <Button
          data-testid="button-bookmark"
          variant="ghost"
          size="icon"
          onClick={onBookmarkClick}
          className="rounded-xl"
        >
          <Bookmark className="w-5 h-5" />
        </Button>
        <Button
          data-testid="button-reader-settings"
          variant="ghost"
          size="icon"
          onClick={onSettingsClick}
          className="rounded-xl"
        >
          <Settings2 className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
