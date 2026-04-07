import { useState } from "react";
import { useLeaderboard } from "@/hooks/use-profile";
import {
  useIdentity, useSetIdentity, useScores, useStreak, useMissions, useUserMissions,
  useSkills, useUserSkills, useChallenges, useChallengeSubmissions,
  useJoinMission, useSubmitProof, useUnlockSkill, useSubmitChallenge, useVoteSubmission,
  useScoreLeaderboard, SDG_IDENTITIES, xpProgress, SDG_NAMES,
} from "@/hooks/use-gamification";
import { useProfile } from "@/hooks/use-profile";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Trophy, Medal, Star, Award, Crown, Flame, Zap, Target, Users,
  Lock, CheckCircle, Globe, Map, Timer, ArrowUp, Shield, Swords, TrendingUp, Gamepad2, Heart, ArrowRight
} from "lucide-react";
import { SdgIcon } from "@/components/SdgIcon";
import { Link } from "wouter";

// ─────────────────────────────────────────────
// COUNTDOWN TIMER
// ─────────────────────────────────────────────
function CountdownTimer({ endDate }: { endDate: string }) {
  const end = new Date(endDate).getTime();
  const now = Date.now();
  const diff = Math.max(0, end - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (diff === 0) return <span className="text-xs text-destructive font-medium">Ended</span>;
  return (
    <div className="flex items-center gap-1 text-xs font-mono">
      <Timer className="w-3 h-3 text-orange-500" />
      <span className="text-orange-600 font-semibold">{days}d {hours}h {mins}m</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// IDENTITY CARD
// ─────────────────────────────────────────────
function IdentityCard() {
  const { data: identity } = useIdentity();
  const { data: scores } = useScores();
  const { data: streak } = useStreak();
  const sdgId = SDG_IDENTITIES.find(i => i.id === identity?.primaryIdentity);
  if (!identity) return null;
  const xp = xpProgress(identity.xp || 0);

  return (
    <div className="bg-gradient-to-br from-primary/90 to-primary text-white rounded-2xl p-6 shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-8 translate-x-8" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-8 -translate-x-8" />
      <div className="relative flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="flex-shrink-0">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-4xl border border-white/30 shadow-inner">
            {sdgId?.icon || '🌱'}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-bold">{identity.primaryIdentity}</h2>
            <span className="bg-yellow-400/30 border border-yellow-400/50 text-yellow-200 text-xs font-bold px-2 py-0.5 rounded-full">
              LVL {xp.level}
            </span>
          </div>
          <p className="text-white/70 text-sm mb-3">{sdgId?.desc || 'SDG Champion'}</p>
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-white/70">
              <span>XP Progress</span>
              <span>{identity.xp} / {(identity.xp || 0) + (xp.needed - xp.current)} XP</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2.5">
              <div className="bg-yellow-400 h-2.5 rounded-full transition-all duration-700" style={{ width: `${xp.pct}%` }} />
            </div>
            <div className="text-xs text-white/60">{xp.needed - xp.current} XP to level {xp.level + 1}</div>
          </div>
        </div>
        <div className="flex md:flex-col gap-4 shrink-0">
          <div className="text-center">
            <div className="flex items-center gap-1 text-orange-300">
              <Flame className="w-4 h-4" />
              <span className="text-2xl font-bold">{streak?.currentStreak || 0}</span>
            </div>
            <div className="text-xs text-white/60">Day Streak</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-300">{scores?.impactScore || 0}</div>
            <div className="text-xs text-white/60">Impact Score</div>
          </div>
        </div>
      </div>
      <div className="relative mt-4 grid grid-cols-3 gap-3">
        {[
          { label: 'Impact', value: scores?.impactScore || 0, color: 'bg-green-400/30 border-green-400/40 text-green-200' },
          { label: 'Reputation', value: scores?.reputationScore || 0, color: 'bg-blue-400/30 border-blue-400/40 text-blue-200' },
          { label: 'Influence', value: scores?.influenceScore || 0, color: 'bg-purple-400/30 border-purple-400/40 text-purple-200' },
        ].map(s => (
          <div key={s.label} className={`border rounded-xl p-3 text-center ${s.color}`}>
            <div className="text-xl font-bold">{s.value}</div>
            <div className="text-xs opacity-80">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MISSIONS TAB
// ─────────────────────────────────────────────
function MissionsTab() {
  const { data: missions, isLoading } = useMissions('active');
  const { data: userMissions } = useUserMissions();
  const { mutateAsync: joinMission, isPending: joining } = useJoinMission();
  const { mutateAsync: submitProof, isPending: submitting } = useSubmitProof();
  const { toast } = useToast();
  const [proofText, setProofText] = useState<Record<number, string>>({});
  const [showProof, setShowProof] = useState<number | null>(null);

  const joinedMissionIds = new Set(userMissions?.map(m => m.mission.id) || []);

  const handleJoin = async (missionId: number) => {
    try {
      await joinMission(missionId);
      toast({ title: "Mission Joined! 🚀", description: "You've earned 20 Impact XP for joining!" });
    } catch {
      toast({ title: "Error", description: "Could not join mission.", variant: "destructive" });
    }
  };

  const handleProof = async (missionId: number) => {
    const proof = proofText[missionId];
    if (!proof?.trim()) return;
    try {
      await submitProof({ missionId, proof });
      toast({ title: "Proof Submitted! ⭐", description: "You've earned 100 Impact XP!" });
      setShowProof(null);
    } catch {
      toast({ title: "Error", description: "Could not submit proof.", variant: "destructive" });
    }
  };

  const sdgColors: Record<number, string> = {
    15: 'bg-green-100 border-green-200', 14: 'bg-blue-100 border-blue-200',
    7: 'bg-yellow-100 border-yellow-200', 13: 'bg-emerald-100 border-emerald-200',
  };

  if (isLoading) return <div className="text-center text-muted-foreground py-12">Loading missions...</div>;

  return (
    <div className="space-y-6">
      {userMissions && userMissions.length > 0 && (
        <div>
          <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-3">Your Active Missions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userMissions.map(({ mission, participant }) => (
              <Card key={mission.id} className="border-primary/20 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <SdgIcon id={mission.sdgGoal} size="sm" />
                      <span className="font-semibold text-sm">{mission.title}</span>
                    </div>
                    {participant.status === 'completed'
                      ? <Badge className="bg-green-100 text-green-700 border-green-200"><CheckCircle className="w-3 h-3 mr-1" />Done</Badge>
                      : <Badge variant="outline" className="text-blue-600 border-blue-200">Active</Badge>
                    }
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <CountdownTimer endDate={mission.endDate} />
                    <span>{mission.rewardXp} XP reward</span>
                  </div>
                  {participant.status !== 'completed' && (
                    <div className="mt-3">
                      {showProof === mission.id ? (
                        <div className="space-y-2">
                          <Textarea
                            placeholder="Describe your contribution, share a link, or paste evidence..."
                            value={proofText[mission.id] || ''}
                            onChange={e => setProofText(p => ({ ...p, [mission.id]: e.target.value }))}
                            className="text-sm min-h-[80px]"
                            data-testid={`input-proof-${mission.id}`}
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleProof(mission.id)} disabled={submitting} data-testid={`button-submit-proof-${mission.id}`}>
                              Submit Proof
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setShowProof(null)}>Cancel</Button>
                          </div>
                        </div>
                      ) : (
                        <Button size="sm" variant="outline" className="w-full" onClick={() => setShowProof(mission.id)} data-testid={`button-show-proof-${mission.id}`}>
                          Submit Evidence
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-3">Available Missions</h3>
        <div className="space-y-4">
          {(missions || []).filter(m => !joinedMissionIds.has(m.id)).map((mission) => (
            <Card key={mission.id} className={`overflow-hidden border ${sdgColors[mission.sdgGoal] || 'bg-card border-border'}`}>
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-14 h-14 rounded-xl bg-white/80 border border-current/10 flex items-center justify-center shadow-sm">
                      <SdgIcon id={mission.sdgGoal} size="md" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <h4 className="font-bold text-lg leading-tight">{mission.title}</h4>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Map className="w-3 h-3" />{mission.location}</span>
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" />Up to {mission.maxParticipants}</span>
                          <CountdownTimer endDate={mission.endDate} />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-yellow-100 border border-yellow-200 text-yellow-700 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                          <Zap className="w-3 h-3" />{mission.rewardXp} XP
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{mission.description}</p>
                    <div className="mt-3 flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="text-xs">{SDG_NAMES[mission.sdgGoal] || `SDG ${mission.sdgGoal}`}</Badge>
                      <Button size="sm" onClick={() => handleJoin(mission.id)} disabled={joining} data-testid={`button-join-mission-${mission.id}`}>
                        Join Mission
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {(missions || []).filter(m => !joinedMissionIds.has(m.id)).length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              <CheckCircle className="w-10 h-10 mx-auto mb-2 text-green-500/50" />
              <p>You've joined all available missions!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// LEADERBOARD TAB
// ─────────────────────────────────────────────
function LeaderboardTab() {
  const [tab, setTab] = useState<'points' | 'impact' | 'reputation' | 'influence'>('points');
  const { data: pointsBoard } = useLeaderboard();
  const { data: impactBoard } = useScoreLeaderboard('impact');
  const { data: repBoard } = useScoreLeaderboard('reputation');
  const { data: infBoard } = useScoreLeaderboard('influence');

  const boardMap = { points: pointsBoard, impact: impactBoard, reputation: repBoard, influence: infBoard };
  const current = boardMap[tab] || [];

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['points', 'impact', 'reputation', 'influence'] as const).map(t => (
          <Button
            key={t}
            size="sm"
            variant={tab === t ? 'default' : 'outline'}
            onClick={() => setTab(t)}
            className="capitalize"
            data-testid={`button-leaderboard-${t}`}
          >
            {t === 'points' ? '⭐ Points' : t === 'impact' ? '🌍 Impact' : t === 'reputation' ? '🏆 Reputation' : '📡 Influence'}
          </Button>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 capitalize">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Global {tab} Leaderboard
          </CardTitle>
          <CardDescription>Top contributors ranked by {tab} score</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {current.map((user: any, index: number) => {
              const score = tab === 'points' ? user.points
                : tab === 'impact' ? user.impactScore
                : tab === 'reputation' ? user.reputationScore
                : user.influenceScore;
              return (
                <div
                  key={user.id || user.userId}
                  className={`flex items-center justify-between p-3 rounded-xl transition-colors
                    ${index < 3 ? 'bg-yellow-50 border border-yellow-100' : 'hover:bg-muted/50'}`}
                  data-testid={`row-leaderboard-${index}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`
                      w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shadow-sm
                      ${index === 0 ? 'bg-yellow-400 text-white ring-2 ring-yellow-200' :
                        index === 1 ? 'bg-slate-300 text-white ring-2 ring-slate-200' :
                        index === 2 ? 'bg-orange-400 text-white ring-2 ring-orange-200' :
                        'bg-muted text-muted-foreground'}
                    `}>
                      {index < 3 ? medals[index] : index + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-sm">
                        {user.userId ? `User #${user.userId.slice(-6)}` : 'Anonymous'}
                      </div>
                      {user.role && <div className="text-xs text-muted-foreground capitalize">{user.role}</div>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-primary text-lg">{score || 0}</div>
                    <div className="text-xs text-muted-foreground capitalize">{tab}</div>
                  </div>
                </div>
              );
            })}
            {current.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">No rankings yet. Be the first!</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// CHALLENGES TAB
// ─────────────────────────────────────────────
function ChallengesTab() {
  const { data: challenges, isLoading } = useChallenges();
  const { mutateAsync: submitChallenge, isPending } = useSubmitChallenge();
  const { mutateAsync: vote } = useVoteSubmission();
  const { toast } = useToast();
  const [selectedChallenge, setSelectedChallenge] = useState<any | null>(null);
  const [submissionText, setSubmissionText] = useState('');

  const { data: submissions } = useChallengeSubmissions(selectedChallenge?.id);

  const handleSubmit = async () => {
    if (!selectedChallenge || !submissionText.trim()) return;
    try {
      await submitChallenge({ challengeId: selectedChallenge.id, content: submissionText });
      toast({ title: "Submitted! 🎉", description: `You earned 30 Reputation XP!` });
      setSubmissionText('');
    } catch {
      toast({ title: "Error", description: "Could not submit.", variant: "destructive" });
    }
  };

  if (isLoading) return <div className="text-center text-muted-foreground py-12">Loading challenges...</div>;

  const activeChalls = challenges?.filter(c => c.status === 'active') || [];
  const upcomingChalls = challenges?.filter(c => c.status === 'upcoming') || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeChalls.map((challenge) => (
          <Card key={challenge.id} className={`overflow-hidden border-2 ${selectedChallenge?.id === challenge.id ? 'border-primary shadow-md' : 'border-border hover:border-primary/40'} transition-all cursor-pointer`}
            onClick={() => setSelectedChallenge(selectedChallenge?.id === challenge.id ? null : challenge)}
            data-testid={`card-challenge-${challenge.id}`}
          >
            <div className="h-1.5 bg-gradient-to-r from-primary to-secondary" />
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <SdgIcon id={challenge.sdgFocus} size="sm" />
                <div className="flex items-center gap-2">
                  <span className="bg-green-100 text-green-700 border border-green-200 text-xs font-bold px-2 py-0.5 rounded-full">Active</span>
                  <span className="bg-yellow-100 text-yellow-700 border border-yellow-200 text-xs font-bold px-2 py-0.5 rounded-full">+{challenge.rewardPoints} pts</span>
                </div>
              </div>
              <h4 className="font-bold text-base mb-1">{challenge.title}</h4>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{challenge.description}</p>
              <CountdownTimer endDate={challenge.endDate} />
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedChallenge && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base">Submit Your Entry: {selectedChallenge.title}</CardTitle>
            <CardDescription>Share your contribution. Earn +30 Reputation XP and +{selectedChallenge.rewardPoints} pts for winning.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Describe your action, share a link, or paste your evidence..."
              value={submissionText}
              onChange={e => setSubmissionText(e.target.value)}
              className="min-h-[100px]"
              data-testid="input-challenge-submission"
            />
            <Button onClick={handleSubmit} disabled={isPending || !submissionText.trim()} data-testid="button-submit-challenge">
              {isPending ? "Submitting..." : "Submit Entry"}
            </Button>

            {submissions && submissions.length > 0 && (
              <div className="mt-4">
                <h5 className="font-semibold text-sm mb-3 text-muted-foreground uppercase tracking-wider">Community Entries</h5>
                <div className="space-y-3">
                  {submissions.slice(0, 5).map((sub: any) => (
                    <div key={sub.id} className="flex gap-3 bg-background rounded-lg p-3 border" data-testid={`card-submission-${sub.id}`}>
                      <div className="flex-1">
                        <p className="text-sm line-clamp-2">{sub.content}</p>
                        <div className="text-xs text-muted-foreground mt-1">
                          User #{sub.userId?.slice(-6) || '???'}
                        </div>
                      </div>
                      <Button
                        size="sm" variant="ghost"
                        onClick={(e) => { e.stopPropagation(); vote(sub.id); }}
                        className="shrink-0 flex items-center gap-1 text-muted-foreground hover:text-primary"
                        data-testid={`button-vote-${sub.id}`}
                      >
                        <ArrowUp className="w-3 h-3" />
                        {sub.votes}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {upcomingChalls.length > 0 && (
        <div>
          <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-3">Coming Soon</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingChalls.map(c => (
              <Card key={c.id} className="opacity-60 border-dashed" data-testid={`card-upcoming-challenge-${c.id}`}>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <SdgIcon id={c.sdgFocus} size="sm" />
                    <Lock className="w-3 h-3 text-muted-foreground" />
                  </div>
                  <h4 className="font-bold text-base mb-1">{c.title}</h4>
                  <p className="text-xs text-muted-foreground">{c.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// SKILL TREE TAB
// ─────────────────────────────────────────────
function SkillTreeTab() {
  const { data: allSkills } = useSkills();
  const { data: userSkills } = useUserSkills();
  const { data: identity } = useIdentity();
  const { mutateAsync: unlock, isPending } = useUnlockSkill();
  const { toast } = useToast();

  const unlockedIds = new Set(userSkills?.map((s: any) => s.skillId) || []);
  const userLevel = xpProgress(identity?.xp || 0).level;

  const handleUnlock = async (skillId: number) => {
    try {
      await unlock(skillId);
      toast({ title: "Skill Unlocked! 🎓", description: "Your skill tree grows!" });
    } catch {
      toast({ title: "Error", description: "Could not unlock skill.", variant: "destructive" });
    }
  };

  const byLevel = (allSkills || []).reduce((acc: Record<number, any[]>, s: any) => {
    if (!acc[s.levelRequired]) acc[s.levelRequired] = [];
    acc[s.levelRequired].push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <div className="text-center">
        <p className="text-sm text-muted-foreground">You are Level <strong>{userLevel}</strong>. Unlock skills by reaching the required level.</p>
      </div>
      {Object.keys(byLevel).sort((a,b) => Number(a)-Number(b)).map(level => (
        <div key={level}>
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white
              ${Number(level) <= userLevel ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
              {level}
            </div>
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Level {level} Skills</span>
            <div className="h-px flex-1 bg-border" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {byLevel[Number(level)].map((skill: any) => {
              const unlocked = unlockedIds.has(skill.id);
              const canUnlock = Number(level) <= userLevel && !unlocked;
              const locked = Number(level) > userLevel;
              return (
                <div
                  key={skill.id}
                  className={`relative flex flex-col items-center p-4 rounded-xl border text-center transition-all
                    ${unlocked ? 'bg-primary/5 border-primary/30 shadow-sm' :
                      locked ? 'bg-muted/30 border-dashed opacity-50' :
                      'bg-card border-border hover:border-primary/40 hover:shadow-sm cursor-pointer'}`}
                  data-testid={`card-skill-${skill.id}`}
                >
                  {unlocked && (
                    <div className="absolute top-2 right-2">
                      <CheckCircle className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  {locked && (
                    <div className="absolute top-2 right-2">
                      <Lock className="w-4 h-4 text-muted-foreground/50" />
                    </div>
                  )}
                  <div className="text-3xl mb-2">{skill.icon}</div>
                  <div className="font-semibold text-xs leading-tight mb-1">{skill.name}</div>
                  <div className="text-xs text-muted-foreground mb-2">{skill.category}</div>
                  {canUnlock && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-6 px-2 mt-1"
                      onClick={() => handleUnlock(skill.id)}
                      disabled={isPending}
                      data-testid={`button-unlock-skill-${skill.id}`}
                    >
                      Unlock
                    </Button>
                  )}
                  {unlocked && (
                    <span className="text-xs text-primary font-semibold mt-1">Unlocked</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// BADGES TAB
// ─────────────────────────────────────────────
function BadgesTab() {
  const { data: profile } = useProfile();
  const { data: identity } = useIdentity();
  const xp = xpProgress(identity?.xp || 0);

  const BADGE_DEFS = [
    { id: 'early_adopter', name: 'Early Adopter', icon: <Medal className="w-8 h-8 text-yellow-500" />, desc: 'Joined at launch', earned: true },
    { id: 'first_mission', name: 'Mission Starter', icon: <Target className="w-8 h-8 text-blue-500" />, desc: 'Joined your first mission', earned: (profile?.points || 0) > 0 },
    { id: 'level_5', name: 'Level 5 Hero', icon: <Crown className="w-8 h-8 text-purple-500" />, desc: 'Reached Level 5', earned: xp.level >= 5 },
    { id: 'contributor', name: 'SDG Contributor', icon: <Globe className="w-8 h-8 text-green-500" />, desc: 'Submitted a project', earned: (profile?.points || 0) > 50 },
    { id: 'streak_7', name: '7-Day Streak', icon: <Flame className="w-8 h-8 text-orange-500" />, desc: '7 days in a row', earned: false },
    { id: 'team_player', name: 'Team Player', icon: <Users className="w-8 h-8 text-teal-500" />, desc: 'Collaborated on 3+ missions', earned: false },
    { id: 'champion', name: 'SDG Champion', icon: <Shield className="w-8 h-8 text-red-500" />, desc: 'Reached Level 10', earned: xp.level >= 10 },
    { id: 'influencer', name: 'Influencer', icon: <TrendingUp className="w-8 h-8 text-pink-500" />, desc: 'Impact Score over 500', earned: false },
    { id: 'warrior', name: 'Change Warrior', icon: <Swords className="w-8 h-8 text-indigo-500" />, desc: 'Completed 5 missions', earned: false },
  ];

  const earned = BADGE_DEFS.filter(b => b.earned);
  const locked = BADGE_DEFS.filter(b => !b.earned);

  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-4">Earned Badges ({earned.length})</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {earned.map(badge => (
            <div key={badge.id} className="flex flex-col items-center p-5 bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-2xl text-center shadow-sm" data-testid={`badge-earned-${badge.id}`}>
              {badge.icon}
              <div className="font-bold text-sm mt-2">{badge.name}</div>
              <div className="text-xs text-muted-foreground mt-1">{badge.desc}</div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-4">Locked Badges ({locked.length})</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {locked.map(badge => (
            <div key={badge.id} className="flex flex-col items-center p-5 bg-muted/20 border border-dashed border-muted-foreground/20 rounded-2xl text-center opacity-50" data-testid={`badge-locked-${badge.id}`}>
              {badge.icon}
              <div className="font-bold text-sm mt-2">{badge.name}</div>
              <div className="text-xs text-muted-foreground mt-1">{badge.desc}</div>
              <Lock className="w-3 h-3 mt-2 text-muted-foreground" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// GAMES TAB
// ─────────────────────────────────────────────
function GamesTab() {
  const GAMES = [
    {
      id: 'medi-dash',
      sdg: 3,
      title: 'MediDash',
      subtitle: 'Drive the ambulance, deliver medicine, save lives',
      description: 'Navigate your ambulance through the city, pick up medicine and vaccines from the hospital, and treat all patients before time runs out.',
      xpWin: 75,
      xpPlay: 15,
      icon: <Heart className="w-8 h-8 text-red-500" />,
      bgClass: 'from-green-500/10 to-emerald-500/10 border-green-200',
      tag: 'Good Health & Well-Being',
      tagColor: 'bg-green-100 text-green-700 border-green-200',
      href: '/games/medi-dash',
      status: 'live',
    },
    {
      id: 'climate-racer',
      sdg: 13,
      title: 'Climate Racer',
      subtitle: 'Race to cut emissions before the tipping point',
      description: 'Coming soon — a fast-paced strategy game about reducing carbon emissions across cities.',
      xpWin: 100,
      xpPlay: 20,
      icon: <Globe className="w-8 h-8 text-emerald-500" />,
      bgClass: 'from-emerald-500/5 to-teal-500/5 border-emerald-100',
      tag: 'Climate Action',
      tagColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      href: '#',
      status: 'coming-soon',
    },
    {
      id: 'water-flow',
      sdg: 6,
      title: 'Water Flow',
      subtitle: 'Build pipelines to bring clean water to villages',
      description: 'Coming soon — a puzzle game about routing clean water infrastructure to rural communities.',
      xpWin: 80,
      xpPlay: 15,
      icon: <Globe className="w-8 h-8 text-blue-500" />,
      bgClass: 'from-blue-500/5 to-cyan-500/5 border-blue-100',
      tag: 'Clean Water & Sanitation',
      tagColor: 'bg-blue-100 text-blue-700 border-blue-200',
      href: '#',
      status: 'coming-soon',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-muted-foreground text-sm">Play SDG-themed games to earn XP and deepen your understanding of global goals.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {GAMES.map((game) => (
          <div
            key={game.id}
            className={`relative rounded-2xl border-2 bg-gradient-to-br ${game.bgClass} overflow-hidden flex flex-col`}
            data-testid={`card-game-${game.id}`}
          >
            {game.status === 'coming-soon' && (
              <div className="absolute top-3 right-3">
                <span className="text-xs bg-muted border border-border text-muted-foreground px-2 py-0.5 rounded-full font-medium">Soon</span>
              </div>
            )}
            <div className="p-5 flex-1">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-14 h-14 rounded-xl bg-white/80 border border-white/50 flex items-center justify-center shadow-sm shrink-0">
                  <SdgIcon id={game.sdg} size="md" />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">{game.title}</h3>
                  <p className="text-xs text-muted-foreground">{game.subtitle}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${game.tagColor}`}>SDG {game.sdg} · {game.tag}</span>
              <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{game.description}</p>
              <div className="flex items-center gap-3 mt-3 text-xs">
                <span className="flex items-center gap-1 bg-yellow-100 text-yellow-700 border border-yellow-200 rounded-full px-2 py-0.5">
                  <Zap className="w-3 h-3" />+{game.xpWin} XP win
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  +{game.xpPlay} XP play
                </span>
              </div>
            </div>
            <div className="p-4 pt-0">
              {game.status === 'live' ? (
                <Button asChild className="w-full group" data-testid={`button-play-game-${game.id}`}>
                  <Link href={game.href}>
                    <Gamepad2 className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                    Play Now
                    <ArrowRight className="w-4 h-4 ml-auto" />
                  </Link>
                </Button>
              ) : (
                <Button disabled variant="outline" className="w-full" data-testid={`button-coming-soon-${game.id}`}>
                  <Lock className="w-4 h-4 mr-2" />Coming Soon
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// IDENTITY SELECTOR (for users without an identity)
// ─────────────────────────────────────────────
function IdentitySelector() {
  const { mutateAsync: saveIdentity, isPending } = useSetIdentity();
  const { toast } = useToast();
  const [chosen, setChosen] = useState<string | null>(null);

  const handleSave = async () => {
    if (!chosen) return;
    try {
      await saveIdentity(chosen);
      toast({ title: "Identity Chosen! 🎉", description: `You are now a ${chosen}!` });
    } catch {
      toast({ title: "Error", description: "Could not save identity.", variant: "destructive" });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Choose Your SDG Identity</h2>
        <p className="text-muted-foreground">Your identity shapes your mission path and unlocks themed skill trees.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {SDG_IDENTITIES.map(id => (
          <button
            key={id.id}
            className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all text-center
              ${chosen === id.id ? 'border-primary bg-primary/5 shadow-md' : 'border-border hover:border-primary/40 hover:bg-muted/40'}`}
            onClick={() => setChosen(id.id)}
            data-testid={`button-identity-${id.id.toLowerCase().replace(/\s/g, '-')}`}
          >
            <div className="text-3xl mb-2">{id.icon}</div>
            <div className="font-bold text-sm">{id.id}</div>
            <div className="text-xs text-muted-foreground mt-1">{id.desc}</div>
          </button>
        ))}
      </div>
      {chosen && (
        <div className="text-center">
          <Button size="lg" onClick={handleSave} disabled={isPending} data-testid="button-confirm-identity">
            {isPending ? "Saving..." : `Become a ${chosen} →`}
          </Button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────
export default function Gamification() {
  const { data: identity, isLoading } = useIdentity();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-pulse text-muted-foreground">Loading your profile...</div>
      </div>
    );
  }

  if (!identity) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500 py-8">
        <IdentitySelector />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Impact Zone</h1>
        <p className="text-muted-foreground mt-1">Track your SDG journey, join missions, and climb the rankings.</p>
      </div>

      <IdentityCard />

      <Tabs defaultValue="missions" className="space-y-6">
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1 rounded-xl">
          <TabsTrigger value="missions" className="flex items-center gap-1.5 rounded-lg" data-testid="tab-missions">
            <Target className="w-4 h-4" />Missions
          </TabsTrigger>
          <TabsTrigger value="games" className="flex items-center gap-1.5 rounded-lg" data-testid="tab-games">
            <Gamepad2 className="w-4 h-4" />Games
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="flex items-center gap-1.5 rounded-lg" data-testid="tab-leaderboard">
            <Trophy className="w-4 h-4" />Leaderboard
          </TabsTrigger>
          <TabsTrigger value="challenges" className="flex items-center gap-1.5 rounded-lg" data-testid="tab-challenges">
            <Star className="w-4 h-4" />Challenges
          </TabsTrigger>
          <TabsTrigger value="skills" className="flex items-center gap-1.5 rounded-lg" data-testid="tab-skills">
            <Zap className="w-4 h-4" />Skill Tree
          </TabsTrigger>
          <TabsTrigger value="badges" className="flex items-center gap-1.5 rounded-lg" data-testid="tab-badges">
            <Award className="w-4 h-4" />Badges
          </TabsTrigger>
        </TabsList>

        <TabsContent value="missions"><MissionsTab /></TabsContent>
        <TabsContent value="games"><GamesTab /></TabsContent>
        <TabsContent value="leaderboard"><LeaderboardTab /></TabsContent>
        <TabsContent value="challenges"><ChallengesTab /></TabsContent>
        <TabsContent value="skills"><SkillTreeTab /></TabsContent>
        <TabsContent value="badges"><BadgesTab /></TabsContent>
      </Tabs>
    </div>
  );
}
