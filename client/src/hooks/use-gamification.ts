import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./use-auth";

// ============================================
// IDENTITY
// ============================================

export function useIdentity() {
  return useQuery({
    queryKey: ['/api/identity'],
    queryFn: async () => {
      const res = await fetch('/api/identity', { credentials: 'include' });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error('Failed to fetch identity');
      return res.json();
    },
  });
}

export function useSetIdentity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (primaryIdentity: string) => {
      const res = await fetch('/api/identity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ primaryIdentity }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to set identity');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/identity'] });
    },
  });
}

export function useScores() {
  return useQuery({
    queryKey: ['/api/scores'],
    queryFn: async () => {
      const res = await fetch('/api/scores', { credentials: 'include' });
      if (!res.ok) return { impactScore: 0, reputationScore: 0, influenceScore: 0 };
      return res.json();
    },
  });
}

// ============================================
// STREAKS
// ============================================

export function useStreak() {
  return useQuery({
    queryKey: ['/api/streak'],
    queryFn: async () => {
      const res = await fetch('/api/streak', { credentials: 'include' });
      if (!res.ok) return { currentStreak: 0, longestStreak: 0 };
      return res.json();
    },
  });
}

export function usePingStreak() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/streak/ping', {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to ping streak');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/streak'] });
    },
  });
}

// ============================================
// MISSIONS
// ============================================

export function useMissions(status?: string) {
  return useQuery({
    queryKey: ['/api/missions', status],
    queryFn: async () => {
      const url = status ? `/api/missions?status=${status}` : '/api/missions';
      const res = await fetch(url, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch missions');
      return res.json() as Promise<any[]>;
    },
  });
}

export function useUserMissions() {
  return useQuery({
    queryKey: ['/api/user/missions'],
    queryFn: async () => {
      const res = await fetch('/api/user/missions', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json() as Promise<{ mission: any; participant: any }[]>;
    },
  });
}

export function useMissionParticipants(missionId: number) {
  return useQuery({
    queryKey: ['/api/missions', missionId, 'participants'],
    queryFn: async () => {
      const res = await fetch(`/api/missions/${missionId}/participants`, { credentials: 'include' });
      if (!res.ok) return [];
      return res.json() as Promise<any[]>;
    },
    enabled: !!missionId,
  });
}

export function useJoinMission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (missionId: number) => {
      const res = await fetch('/api/missions/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to join mission');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/missions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/missions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/scores'] });
      queryClient.invalidateQueries({ queryKey: ['/api/identity'] });
    },
  });
}

export function useSubmitProof() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ missionId, proof }: { missionId: number; proof: string }) => {
      const res = await fetch('/api/missions/proof', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId, proof }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to submit proof');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user/missions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/scores'] });
      queryClient.invalidateQueries({ queryKey: ['/api/identity'] });
    },
  });
}

// ============================================
// SKILLS
// ============================================

export function useSkills() {
  return useQuery({
    queryKey: ['/api/skills'],
    queryFn: async () => {
      const res = await fetch('/api/skills', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch skills');
      return res.json() as Promise<any[]>;
    },
  });
}

export function useUserSkills() {
  return useQuery({
    queryKey: ['/api/user/skills'],
    queryFn: async () => {
      const res = await fetch('/api/user/skills', { credentials: 'include' });
      if (!res.ok) return [];
      return res.json() as Promise<any[]>;
    },
  });
}

export function useUnlockSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (skillId: number) => {
      const res = await fetch('/api/skills/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skillId }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to unlock skill');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user/skills'] });
    },
  });
}

// ============================================
// WEEKLY CHALLENGES
// ============================================

export function useChallenges() {
  return useQuery({
    queryKey: ['/api/challenges'],
    queryFn: async () => {
      const res = await fetch('/api/challenges', { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch challenges');
      return res.json() as Promise<any[]>;
    },
  });
}

export function useChallengeSubmissions(challengeId: number) {
  return useQuery({
    queryKey: ['/api/challenges', challengeId, 'submissions'],
    queryFn: async () => {
      const res = await fetch(`/api/challenges/${challengeId}/submissions`, { credentials: 'include' });
      if (!res.ok) return [];
      return res.json() as Promise<any[]>;
    },
    enabled: !!challengeId,
  });
}

export function useSubmitChallenge() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ challengeId, content }: { challengeId: number; content: string }) => {
      const res = await fetch('/api/challenges/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, content }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to submit challenge');
      return res.json();
    },
    onSuccess: (_, { challengeId }) => {
      queryClient.invalidateQueries({ queryKey: ['/api/challenges', challengeId, 'submissions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/scores'] });
      queryClient.invalidateQueries({ queryKey: ['/api/identity'] });
    },
  });
}

export function useVoteSubmission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (submissionId: number) => {
      const res = await fetch('/api/challenges/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to vote');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/challenges'] });
    },
  });
}

// ============================================
// SCORE LEADERBOARD
// ============================================

export function useScoreLeaderboard(type: 'impact' | 'reputation' | 'influence') {
  return useQuery({
    queryKey: ['/api/leaderboard/scores', type],
    queryFn: async () => {
      const res = await fetch(`/api/leaderboard/scores?type=${type}`, { credentials: 'include' });
      if (!res.ok) return [];
      return res.json() as Promise<any[]>;
    },
  });
}

// ============================================
// XP AWARD (for games)
// ============================================

export function useAddXp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (amount: number) => {
      const res = await fetch('/api/xp/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to add XP');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/identity'] });
      queryClient.invalidateQueries({ queryKey: ['/api/scores'] });
    },
  });
}

// ============================================
// MATCHMAKING
// ============================================

export function useMatchmaking(userId?: string) {
  return useQuery({
    queryKey: ['/api/matchmaking', userId],
    queryFn: async () => {
      const res = await fetch(`/api/matchmaking/${userId}`, { credentials: 'include' });
      if (!res.ok) return { teammates: [], missions: [] };
      return res.json();
    },
    enabled: !!userId,
  });
}

// ============================================
// HELPERS
// ============================================

export const SDG_IDENTITIES = [
  { id: 'Climate Hacker', icon: '🌍', color: '#4C9F38', sdg: 13, desc: 'Fight climate change with innovation' },
  { id: 'Poverty Slayer', icon: '⚔️', color: '#E5243B', sdg: 1, desc: 'End poverty through economic empowerment' },
  { id: 'Policy Architect', icon: '🏛️', color: '#26BDE2', sdg: 16, desc: 'Build just institutions and governance' },
  { id: 'Health Guardian', icon: '🏥', color: '#4C9F38', sdg: 3, desc: 'Protect wellbeing for all people' },
  { id: 'Ocean Defender', icon: '🌊', color: '#0A97D9', sdg: 14, desc: 'Conserve marine life and resources' },
  { id: 'Food Pioneer', icon: '🌾', color: '#DDA63A', sdg: 2, desc: 'Innovate for zero hunger solutions' },
  { id: 'Energy Visionary', icon: '⚡', color: '#FCC30B', sdg: 7, desc: 'Power the future with clean energy' },
  { id: 'Equality Champion', icon: '✊', color: '#FF3A21', sdg: 10, desc: 'Reduce inequalities for all people' },
];

export function xpToLevel(xp: number): number {
  if (xp < 100) return 1;
  return Math.floor(Math.log(xp / 100) / Math.log(1.5)) + 2;
}

export function xpForLevel(level: number): number {
  if (level === 1) return 100;
  return Math.round(100 * Math.pow(1.5, level - 1));
}

export function xpProgress(xp: number): { level: number; current: number; needed: number; pct: number } {
  const level = xpToLevel(xp);
  const thisLevelXp = level === 1 ? 0 : Math.round(100 * Math.pow(1.5, level - 2));
  const nextLevelXp = xpForLevel(level);
  const current = xp - thisLevelXp;
  const needed = nextLevelXp - thisLevelXp;
  return { level, current: Math.max(0, current), needed, pct: Math.min(100, Math.round((current / needed) * 100)) };
}

export const SDG_NAMES: Record<number, string> = {
  1: 'No Poverty', 2: 'Zero Hunger', 3: 'Good Health', 4: 'Quality Education',
  5: 'Gender Equality', 6: 'Clean Water', 7: 'Clean Energy', 8: 'Decent Work',
  9: 'Industry & Innovation', 10: 'Reduced Inequalities', 11: 'Sustainable Cities',
  12: 'Responsible Consumption', 13: 'Climate Action', 14: 'Life Below Water',
  15: 'Life on Land', 16: 'Peace & Justice', 17: 'Partnerships',
};
