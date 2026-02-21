import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type UserProfile } from "@shared/routes";
import { z } from "zod";

// ============================================
// PROFILE & GAMIFICATION
// ============================================

export function useProfile() {
  return useQuery({
    queryKey: [api.profile.get.path],
    queryFn: async () => {
      const res = await fetch(api.profile.get.path, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch profile");
      return api.profile.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const validated = api.profile.update.input.parse(data);
      const res = await fetch(api.profile.update.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return api.profile.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profile.get.path] });
    },
  });
}

export function useLeaderboard() {
  return useQuery({
    queryKey: [api.gamification.getLeaderboard.path],
    queryFn: async () => {
      const res = await fetch(api.gamification.getLeaderboard.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch leaderboard");
      return api.gamification.getLeaderboard.responses[200].parse(await res.json());
    },
  });
}
