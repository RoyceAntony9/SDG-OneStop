import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Sdgs from "@/pages/Sdgs";
import Projects from "@/pages/Projects";
import ProjectDetails from "@/pages/ProjectDetails";
import Gamification from "@/pages/Gamification";
import MediDash from "@/pages/MediDash";
import Profile from "@/pages/Profile";

function AuthenticatedApp() {
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex min-h-screen w-full bg-background/50">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center h-16 border-b px-4 lg:px-8 bg-background sticky top-0 z-10 backdrop-blur-sm bg-background/80">
            <SidebarTrigger />
          </header>
          <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
            <Switch>
              <Route path="/" component={Dashboard} />
              <Route path="/sdgs" component={Sdgs} />
              <Route path="/projects" component={Projects} />
              <Route path="/projects/:id" component={ProjectDetails} />
              <Route path="/gamification" component={Gamification} />
              <Route path="/games/medi-dash" component={MediDash} />
              <Route path="/profile" component={Profile} />
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/20"></div>
          <div className="text-sm text-muted-foreground">Loading SDG Platform...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Landing />;
  }

  return <AuthenticatedApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
