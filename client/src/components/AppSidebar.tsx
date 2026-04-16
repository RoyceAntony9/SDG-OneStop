import {
  LayoutDashboard,
  Globe,
  Trophy,
  UserCircle,
  LogOut,
  Target,
  Flame,
  Zap,
  Rss,
  Shield,
  Award,
  FileCheck,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useIdentity, useStreak, xpProgress } from "@/hooks/use-gamification";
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
  { title: "My Submissions", url: "/my-submissions", icon: FileCheck },
  { title: "Certificates", url: "/my-certificates", icon: Award },
  { title: "Impact Zone", url: "/gamification", icon: Trophy },
  { title: "Activity Feed", url: "/feed", icon: Rss },
  { title: "Profile", url: "/profile", icon: UserCircle },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { data: identity } = useIdentity();
  const { data: streak } = useStreak();

  const xp = xpProgress(identity?.xp || 0);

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

        {/* Admin link (only for admin users) */}
        {user?.role === 'admin' && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={location === '/admin'}
                    tooltip="Admin Dashboard"
                    className="h-10 transition-all duration-200"
                  >
                    <Link href="/admin" className="flex items-center gap-3">
                      <Shield className="w-5 h-5" />
                      <span className="font-medium">Admin Dashboard</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Identity XP Widget */}
        {identity && (
          <SidebarGroup className="mt-4">
            <SidebarGroupLabel>Your Progress</SidebarGroupLabel>
            <SidebarGroupContent>
              <Link href="/gamification">
                <div className="mx-1 p-3 rounded-xl bg-primary/5 border border-primary/10 hover:bg-primary/10 transition-colors cursor-pointer">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-primary" />
                      <span className="text-xs font-semibold text-primary">Level {xp.level}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{xp.pct}%</span>
                  </div>
                  <div className="w-full bg-primary/10 rounded-full h-1.5">
                    <div
                      className="bg-primary h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${xp.pct}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1.5 truncate">{identity.primaryIdentity}</div>
                </div>
              </Link>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
              {user?.firstName?.[0] || "U"}
            </div>
            {streak && streak.currentStreak > 0 && (
              <div className="absolute -top-1 -right-1 bg-orange-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {streak.currentStreak > 9 ? '9+' : streak.currentStreak}
              </div>
            )}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.firstName || user?.email}</p>
            {streak && streak.currentStreak > 0 && (
              <p className="text-xs text-orange-500 flex items-center gap-0.5">
                <Flame className="w-3 h-3" />
                {streak.currentStreak}-day streak
              </p>
            )}
          </div>
        </div>
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive transition-colors px-2 py-2 rounded-md hover:bg-muted"
          data-testid="button-sign-out"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
