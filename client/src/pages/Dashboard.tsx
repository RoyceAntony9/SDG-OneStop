import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useProfile, useLeaderboard } from "@/hooks/use-profile";
import { useProjects } from "@/hooks/use-projects";
import { useIdentity, useScores, useStreak, usePingStreak, xpProgress, SDG_IDENTITIES } from "@/hooks/use-gamification";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SdgIcon } from "@/components/SdgIcon";
import { Trophy, TrendingUp, Users, Target, ArrowRight, Flame, Zap, Globe, Star } from "lucide-react";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useQuery } from "@tanstack/react-query";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: projects } = useProjects();
  const { data: leaderboard } = useLeaderboard();
  const { data: identity } = useIdentity();
  const { data: scores } = useScores();
  const { data: streak } = useStreak();
  const { mutate: pingStreak } = usePingStreak();

  const { data: weeklyActivity } = useQuery({
    queryKey: ["/api/activity/weekly"],
    queryFn: async () => {
      const res = await fetch("/api/activity/weekly", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  useEffect(() => {
    pingStreak();
  }, []);

  const xp = xpProgress(identity?.xp || 0);
  const sdgId = SDG_IDENTITIES.find(i => i.id === identity?.primaryIdentity);

  const activityData = weeklyActivity || [
    { name: 'Mon', contributions: 0 },
    { name: 'Tue', contributions: 0 },
    { name: 'Wed', contributions: 0 },
    { name: 'Thu', contributions: 0 },
    { name: 'Fri', contributions: 0 },
    { name: 'Sat', contributions: 0 },
    { name: 'Sun', contributions: 0 },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user?.firstName || 'Changemaker'}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's an overview of your impact and progress towards the SDGs.
          </p>
        </div>
        {streak && streak.currentStreak > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-orange-50 border border-orange-200 rounded-2xl" data-testid="text-streak">
            <Flame className="w-5 h-5 text-orange-500" />
            <div>
              <div className="text-xs text-orange-700 font-medium">Day Streak</div>
              <div className="text-xl font-bold text-orange-600 leading-none">{streak.currentStreak}</div>
            </div>
          </div>
        )}
      </div>

      {/* Identity + XP Banner */}
      {identity ? (
        <div className="relative bg-gradient-to-r from-primary to-primary/80 rounded-2xl p-5 text-white overflow-hidden shadow-lg">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1),transparent_60%)]" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center text-3xl shrink-0">
              {sdgId?.icon || '🌱'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-lg">{identity.primaryIdentity}</span>
                <span className="bg-yellow-400/30 border border-yellow-400/50 text-yellow-200 text-xs font-bold px-2 py-0.5 rounded-full">
                  Level {xp.level}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/70 mb-2">
                <Zap className="w-3 h-3" />
                <span>{identity.xp} XP total · {xp.needed - xp.current} XP to next level</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2">
                <div
                  className="bg-yellow-400 h-2 rounded-full transition-all duration-700"
                  style={{ width: `${xp.pct}%` }}
                />
              </div>
            </div>
            <div className="flex gap-4 shrink-0 sm:text-right">
              <div>
                <div className="text-xl font-bold text-green-300">{scores?.impactScore || 0}</div>
                <div className="text-xs text-white/60">Impact</div>
              </div>
              <div>
                <div className="text-xl font-bold text-blue-300">{scores?.reputationScore || 0}</div>
                <div className="text-xs text-white/60">Reputation</div>
              </div>
              <div>
                <div className="text-xl font-bold text-purple-300">{scores?.influenceScore || 0}</div>
                <div className="text-xs text-white/60">Influence</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-lg">Set Up Your SDG Identity</h3>
              <p className="text-muted-foreground text-sm mt-0.5">Choose your identity to start earning XP and unlocking skills.</p>
            </div>
            <Button asChild data-testid="button-setup-identity">
              <Link href="/gamification">Get Started →</Link>
            </Button>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-stat-projects">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
            <Target className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projects?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">SDG-aligned</p>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-points">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Points</CardTitle>
            <Trophy className="w-4 h-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{profile?.points || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Lifetime total</p>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-impact">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Impact Score</CardTitle>
            <TrendingUp className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{scores?.impactScore || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">From missions & projects</p>
          </CardContent>
        </Card>
        <Card data-testid="card-stat-level">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">XP Level</CardTitle>
            <Star className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{identity ? xp.level : '—'}</div>
            {identity && <Progress value={xp.pct} className="h-1.5 mt-2" />}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Activity Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Activity</CardTitle>
              <CardDescription>Your contribution activity this week</CardDescription>
            </CardHeader>
            <CardContent className="h-[220px]">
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

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Leaderboard Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-500" />
                Top Contributors
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {leaderboard?.slice(0, 5).map((user, index) => (
                  <div key={user.id} className="flex items-center justify-between" data-testid={`row-top-contributor-${index}`}>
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
                        #{user.userId?.slice(-6)}
                      </span>
                    </div>
                    <span className="text-xs font-mono text-muted-foreground">{user.points} pts</span>
                  </div>
                ))}
              </div>
              <Button variant="ghost" className="w-full mt-4 text-xs" asChild>
                <Link href="/gamification">Full Leaderboard</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-none">
            <CardHeader>
              <CardTitle className="text-white">Join the Movement</CardTitle>
              <CardDescription className="text-white/80">
                Start a project or join a mission to make a difference today.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="secondary" className="w-full justify-start text-secondary-foreground" asChild>
                <Link href="/projects"><Target className="w-4 h-4 mr-2" /> Start a Project</Link>
              </Button>
              <Button variant="outline" className="w-full justify-start border-white/20 hover:bg-white/10 text-white hover:text-white" asChild>
                <Link href="/gamification"><Globe className="w-4 h-4 mr-2" /> View Missions</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
