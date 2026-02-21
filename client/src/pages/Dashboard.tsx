import { useAuth } from "@/hooks/use-auth";
import { useProfile, useLeaderboard } from "@/hooks/use-profile";
import { useProjects } from "@/hooks/use-projects";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SdgIcon } from "@/components/SdgIcon";
import { Trophy, TrendingUp, Users, Target, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: projects } = useProjects();
  const { data: leaderboard } = useLeaderboard();

  // Mock data for charts
  const impactData = [
    { name: 'Environment', value: 400, color: '#4C9F38' },
    { name: 'Social', value: 300, color: '#E5243B' },
    { name: 'Economic', value: 300, color: '#DDA63A' },
  ];

  const activityData = [
    { name: 'Mon', contributions: 4 },
    { name: 'Tue', contributions: 7 },
    { name: 'Wed', contributions: 3 },
    { name: 'Thu', contributions: 9 },
    { name: 'Fri', contributions: 5 },
    { name: 'Sat', contributions: 2 },
    { name: 'Sun', contributions: 1 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user?.firstName || 'Changemaker'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's an overview of your impact and progress towards the SDGs.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Card className="flex items-center p-3 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-200">
            <Trophy className="w-5 h-5 text-yellow-600 mr-2" />
            <span className="font-bold text-yellow-700">{profile?.points || 0} Points</span>
          </Card>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <Target className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projects?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">+2 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Collaborations</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground mt-1">Across 3 countries</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Impact Score</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">845</div>
            <p className="text-xs text-muted-foreground mt-1">Top 5% of users</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Badges Earned</CardTitle>
            <Trophy className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profile?.badges?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Next badge in 50 pts</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          {/* Charts Section */}
          <Card>
            <CardHeader>
              <CardTitle>Impact Distribution</CardTitle>
              <CardDescription>Your contributions categorized by SDG pillars</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="contributions" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Projects */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Recommended Projects</h3>
              <Link href="/projects" className="text-sm text-primary hover:underline flex items-center">
                View All <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects?.slice(0, 2).map((project) => (
                <Link key={project.id} href={`/projects/${project.id}`} className="block group">
                  <div className="bg-card hover:bg-accent/5 border rounded-xl p-5 transition-all hover:shadow-md hover:border-primary/20 h-full">
                    <div className="flex gap-2 mb-3">
                      {project.sdgs.slice(0, 3).map(sdg => (
                        <SdgIcon key={sdg} id={sdg} size="sm" />
                      ))}
                    </div>
                    <h4 className="font-bold text-lg group-hover:text-primary transition-colors line-clamp-1">{project.title}</h4>
                    <p className="text-muted-foreground text-sm mt-2 line-clamp-2">{project.description}</p>
                    <div className="mt-4 flex items-center text-xs text-muted-foreground">
                      <Users className="w-3 h-3 mr-1" /> {project.upvotes} supporters
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Area */}
        <div className="space-y-8">
          {/* Leaderboard Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Top Contributors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leaderboard?.slice(0, 5).map((user, index) => (
                  <div key={user.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`
                        w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                        ${index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                          index === 1 ? 'bg-slate-100 text-slate-700' : 
                          index === 2 ? 'bg-orange-100 text-orange-700' : 'text-muted-foreground'}
                      `}>
                        {index + 1}
                      </div>
                      <span className="font-medium text-sm truncate max-w-[120px]">
                        {user.userId}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">{user.points} pts</span>
                  </div>
                ))}
              </div>
              <Button variant="ghost" className="w-full mt-4 text-xs" asChild>
                <Link href="/gamification">View Leaderboard</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-none">
            <CardHeader>
              <CardTitle className="text-white">Join the Movement</CardTitle>
              <CardDescription className="text-white/80">
                Start a project or join a team to make a difference today.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="secondary" className="w-full justify-start text-secondary-foreground">
                <Target className="w-4 h-4 mr-2" /> Start a Project
              </Button>
              <Button variant="outline" className="w-full justify-start border-white/20 hover:bg-white/10 text-white hover:text-white">
                <Users className="w-4 h-4 mr-2" /> Find a Team
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
