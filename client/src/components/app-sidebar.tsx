
import { Home, BookOpen, Search, NotebookPen, BookMarked, Pen, GraduationCap, Highlighter } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "Chapters",
    url: "/chapters",
    icon: BookOpen,
  },
  {
    title: "Search",
    url: "/search",
    icon: Search,
  },
  {
    title: "AI Chat",
    url: "/ai-chat",
    icon: NotebookPen,
  },
  {
    title: "Glossary",
    url: "/glossary",
    icon: BookMarked,
  },
];

const studyItems = [
  {
    title: "Flashcards",
    url: "/flashcards",
    icon: GraduationCap,
  },
  {
    title: "Highlights",
    url: "/highlights",
    icon: Highlighter,
  },
  {
    title: "Notes",
    url: "/notes",
    icon: Pen,
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar className="border-r border-border/30">
      <SidebarContent className="gap-0">
        <SidebarGroup className="py-3">
          <SidebarGroupLabel className="text-[10px] font-semibold text-muted-foreground px-3 mb-1 h-6">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url}
                    className="h-8 px-3 text-xs font-medium hover:bg-accent/50 data-[active=true]:bg-accent data-[active=true]:text-accent-foreground"
                  >
                    <Link href={item.url} data-testid={`sidebar-${item.title.toLowerCase().replace(' ', '-')}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="py-3">
          <SidebarGroupLabel className="text-[10px] font-semibold text-muted-foreground px-3 mb-1 h-6">
            Study Tools
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {studyItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url}
                    className="h-8 px-3 text-xs font-medium hover:bg-accent/50 data-[active=true]:bg-accent data-[active=true]:text-accent-foreground"
                  >
                    <Link href={item.url} data-testid={`sidebar-${item.title.toLowerCase()}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
