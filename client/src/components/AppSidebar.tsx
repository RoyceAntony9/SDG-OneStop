import { 
  Home, 
  LayoutDashboard, 
  Globe, 
  Trophy, 
  UserCircle,
  LogOut,
  Target
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { SdgIcon } from "./SdgIcon";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "SDG Repository", url: "/sdgs", icon: Globe },
  { title: "Projects", url: "/projects", icon: Target },
  { title: "Impact Zone", url: "/gamification", icon: Trophy },
  { title: "Profile", url: "/profile", icon: UserCircle },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  return (
    <Sidebar>
      <SidebarHeader className="h-16 flex items-center px-6 border-b">
        <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl">
          <SdgIcon id={17} size="sm" />
          SDG One-Stop
        </Link>
      </SidebarHeader>
      
      <SidebarContent className="px-3 py-4">
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url || (item.url !== "/" && location.startsWith(item.url))}
                    tooltip={item.title}
                    className="h-10 transition-all duration-200"
                  >
                    <Link href={item.url} className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
            {user?.firstName?.[0] || "U"}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.firstName}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <a 
          href="/api/logout" 
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive transition-colors px-2 py-2 rounded-md hover:bg-muted"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </a>
      </SidebarFooter>
    </Sidebar>
  );
}
