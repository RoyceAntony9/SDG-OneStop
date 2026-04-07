import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import { useIdentity, useScores, useStreak, useUserSkills, xpProgress, SDG_IDENTITIES } from "@/hooks/use-gamification";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserProfileSchema } from "@shared/schema";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Mail, Flame, Zap, TrendingUp, Star, Award, Globe } from "lucide-react";
import { Link } from "wouter";

export default function Profile() {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: identity } = useIdentity();
  const { data: scores } = useScores();
  const { data: streak } = useStreak();
  const { data: userSkills } = useUserSkills();
  const { mutateAsync: updateProfile, isPending } = useUpdateProfile();
  const { toast } = useToast();

  const xp = xpProgress(identity?.xp || 0);
  const sdgId = SDG_IDENTITIES.find(i => i.id === identity?.primaryIdentity);

  const form = useForm({
    resolver: zodResolver(insertUserProfileSchema),
    defaultValues: {
      userId: user?.id,
      role: profile?.role || "public",
    },
    values: {
      userId: user?.id || "",
      role: profile?.role || "public",
    }
  });

  const onSubmit = async (values: any) => {
    try {
      await updateProfile(values);
      toast({ title: "Profile Updated", description: "Your role has been successfully updated." });
    } catch {
      toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center gap-5">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl font-bold text-primary border border-primary/20">
            {user?.firstName?.[0] || user?.email?.[0]}
          </div>
          {identity && (
            <div className="absolute -bottom-2 -right-2 text-xl">{sdgId?.icon}</div>
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold">{user?.firstName} {user?.lastName}</h1>
          <p className="text-muted-foreground">{user?.email}</p>
          {identity && (
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-primary border-primary/30 text-xs">
                {identity.primaryIdentity}
              </Badge>
              <Badge variant="outline" className="text-xs">
                Level {xp.level}
              </Badge>
            </div>
          )}
        </div>
      </div>

      {/* Identity & XP Card */}
      {identity ? (
        <Card className="border-primary/20 bg-primary/5 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Zap className="w-4 h-4 text-primary" />
              SDG Identity Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-3 bg-background rounded-xl border">
                <div className="text-2xl font-bold text-primary">{xp.level}</div>
                <div className="text-xs text-muted-foreground">Level</div>
              </div>
              <div className="text-center p-3 bg-background rounded-xl border">
                <div className="text-2xl font-bold text-yellow-600">{identity.xp}</div>
                <div className="text-xs text-muted-foreground">Total XP</div>
              </div>
              <div className="text-center p-3 bg-background rounded-xl border">
                <div className="text-2xl font-bold text-orange-500 flex items-center justify-center gap-1">
                  <Flame className="w-5 h-5" />{streak?.currentStreak || 0}
                </div>
                <div className="text-xs text-muted-foreground">Day Streak</div>
              </div>
              <div className="text-center p-3 bg-background rounded-xl border">
                <div className="text-2xl font-bold text-purple-600">{userSkills?.length || 0}</div>
                <div className="text-xs text-muted-foreground">Skills</div>
              </div>
            </div>

            <div className="space-y-1.5 mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">XP to Level {xp.level + 1}</span>
                <span className="font-medium">{xp.current} / {xp.needed}</span>
              </div>
              <Progress value={xp.pct} className="h-2.5" />
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Impact Score', value: scores?.impactScore || 0, icon: <TrendingUp className="w-4 h-4 text-green-500" />, color: 'text-green-600' },
                { label: 'Reputation', value: scores?.reputationScore || 0, icon: <Star className="w-4 h-4 text-blue-500" />, color: 'text-blue-600' },
                { label: 'Influence', value: scores?.influenceScore || 0, icon: <Globe className="w-4 h-4 text-purple-500" />, color: 'text-purple-600' },
              ].map(s => (
                <div key={s.label} className="text-center p-3 bg-background rounded-xl border">
                  <div className="flex justify-center mb-1">{s.icon}</div>
                  <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center gap-3">
            <Award className="w-10 h-10 text-muted-foreground/50" />
            <h3 className="font-semibold">No Identity Selected</h3>
            <p className="text-sm text-muted-foreground max-w-xs">Choose your SDG identity to start earning XP, unlocking skills, and climbing the leaderboard.</p>
            <Button asChild data-testid="button-choose-identity">
              <Link href="/gamification">Choose Identity</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Skills Unlocked */}
      {userSkills && userSkills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="w-4 h-4" /> Unlocked Skills
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {userSkills.map((us: any) => (
                <Badge key={us.id} variant="secondary" className="gap-1 text-sm py-1.5 px-3" data-testid={`badge-skill-${us.skillId}`}>
                  {us.skill?.icon} {us.skill?.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Account Settings</CardTitle>
          <CardDescription>Manage your role and preferences.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input value={user?.email || ""} disabled className="pl-10" data-testid="input-email" />
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-role">
                            <SelectValue placeholder="Select your role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="student">Student / Researcher</SelectItem>
                          <SelectItem value="government">Government Body</SelectItem>
                          <SelectItem value="public">General Public</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={isPending} data-testid="button-save-profile">
                  {isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="text-center">
        <Button variant="outline" className="text-destructive hover:bg-destructive/10 hover:text-destructive" asChild>
          <a href="/api/logout" data-testid="button-sign-out">Sign Out</a>
        </Button>
      </div>
    </div>
  );
}
