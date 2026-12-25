import { BookOpen, Home, Search, NotebookPen, BookMarked } from "lucide-react";
import { Link, useLocation } from "wouter";

const navItems = [
  { icon: Home, label: "Dashboard", path: "/" },
  { icon: BookOpen, label: "Chapters", path: "/chapters" },
  { icon: Search, label: "Search", path: "/search" },
  { icon: NotebookPen, label: "Notebook", path: "/ai-chat" },
  { icon: BookMarked, label: "Glossary", path: "/glossary" },
];

export default function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 bg-card border-t border-border flex items-center justify-around px-4 z-50">
      {navItems.map(({ icon: Icon, label, path }) => {
        const isActive = location === path;
        return (
          <Link key={path} href={path}>
            <button
              data-testid={`button-nav-${label.toLowerCase()}`}
              className={`flex flex-col items-center gap-1 min-w-[60px] transition-all ${
                isActive ? "scale-105" : ""
              }`}
            >
              <Icon
                className={`w-6 h-6 ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              />
              <span
                className={`text-xs font-medium ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </button>
          </Link>
        );
      })}
    </nav>
  );
}
