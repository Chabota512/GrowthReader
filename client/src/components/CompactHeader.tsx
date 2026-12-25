import { useState, ReactNode } from "react";
import { Menu, ChevronLeft, BookOpen, Home, Search, NotebookPen, BookMarked, Settings, GraduationCap, Pen } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import ThemeToggle from "@/components/ThemeToggle";
import { useSidebar } from "@/components/ui/sidebar";

const navItems = [
  { icon: Home, label: "Dashboard", path: "/" },
  { icon: BookOpen, label: "Chapters", path: "/chapters" },
  { icon: Search, label: "Search", path: "/search" },
  { icon: NotebookPen, label: "AI Chat", path: "/ai-chat" },
  { icon: BookMarked, label: "Glossary", path: "/glossary" },
];

const studyItems = [
  { icon: GraduationCap, label: "Flashcards", path: "/flashcards" },
  { icon: Pen, label: "Notes", path: "/notes" },
];

const settingsItems = [
  { icon: Settings, label: "Settings", path: "/settings" },
];

interface CompactHeaderProps {
  title?: string;
  showMenu?: boolean;
  backTo?: string;
  children?: ReactNode;
}

export default function CompactHeader({ 
  title = "Think and Grow Rich", 
  showMenu = true, 
  backTo,
  children 
}: CompactHeaderProps) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { toggleSidebar, isMobile } = useSidebar();

  return (
    <header className="sticky top-0 z-40 bg-background/20 backdrop-blur-lg border-b border-border/30 shadow-sm">
      <div className="flex items-center justify-between px-3 py-1.5">
        {backTo ? (
          <Link href={backTo}>
            <Button variant="ghost" size="icon" data-testid="button-back" className="h-7 w-7 p-0">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
        ) : showMenu ? (
          <>
            {/* Desktop: Toggle sidebar */}
            <Button 
              variant="ghost" 
              size="icon" 
              data-testid="button-menu" 
              className="h-7 w-7 p-0 hidden md:flex"
              onClick={toggleSidebar}
            >
              <Menu className="w-4 h-4" />
            </Button>
            
            {/* Mobile: Open sheet menu */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-menu" className="h-7 w-7 p-0 md:hidden">
                  <Menu className="w-4 h-4" />
                </Button>
              </SheetTrigger>
            <SheetContent side="left" className="w-56">
              <SheetHeader className="pb-2">
                <SheetTitle className="text-sm">Menu</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-3 mt-3">
                <div>
                  <h3 className="text-[10px] font-semibold text-muted-foreground mb-1 px-2">Navigation</h3>
                  <div className="flex flex-col gap-0.5">
                    {navItems.map(({ icon: Icon, label, path }) => {
                      const isActive = location === path;
                      return (
                        <Link key={path} href={path}>
                          <button
                            onClick={() => setOpen(false)}
                            data-testid={`button-nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded-md w-full text-left transition-colors hover:bg-accent/50 ${
                              isActive ? "bg-accent text-accent-foreground" : "text-foreground"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="text-xs font-medium">{label}</span>
                          </button>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-semibold text-muted-foreground mb-1 px-2">Study Tools</h3>
                  <div className="flex flex-col gap-0.5">
                    {studyItems.map(({ icon: Icon, label, path }) => {
                      const isActive = location === path;
                      return (
                        <Link key={path} href={path}>
                          <button
                            onClick={() => setOpen(false)}
                            data-testid={`button-nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded-md w-full text-left transition-colors hover:bg-accent/50 ${
                              isActive ? "bg-accent text-accent-foreground" : "text-foreground"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="text-xs font-medium">{label}</span>
                          </button>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-1.5 border-t">
                  {settingsItems.map(({ icon: Icon, label, path }) => {
                    const isActive = location === path;
                    return (
                      <Link key={path} href={path}>
                        <button
                          onClick={() => setOpen(false)}
                          data-testid={`button-nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
                          className={`flex items-center gap-2 px-2 py-1.5 rounded-md w-full text-left transition-colors hover:bg-accent/50 ${
                            isActive ? "bg-accent text-accent-foreground" : "text-foreground"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-xs font-medium">{label}</span>
                        </button>
                      </Link>
                    );
                  })}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
          </>
        ) : (
          <div className="w-10" />
        )}
        
        <h1 className="text-sm font-semibold truncate flex-1 text-center" data-testid="text-header-title">
          {title}
        </h1>
        
        {children ? (
          <div className="flex items-center gap-0.5">
            {children}
          </div>
        ) : (
          <ThemeToggle />
        )}
      </div>
    </header>
  );
}
