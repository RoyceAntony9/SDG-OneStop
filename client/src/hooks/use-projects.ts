import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateProjectRequest, type CreateCollabRequest, type UpdateCollabRequest } from "@shared/routes";
import { z } from "zod";

// ============================================
// PROJECTS
// ============================================

export function useProjects(sdg?: number) {
  return useQuery({
    queryKey: [api.projects.list.path, sdg],
    queryFn: async () => {
      const url = sdg 
        ? `${api.projects.list.path}?sdg=${sdg}` 
        : api.projects.list.path;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch projects");
      return api.projects.list.responses[200].parse(await res.json());
    },
  });
}

export function useProject(id: number) {
  return useQuery({
    queryKey: [api.projects.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.projects.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch project");
      return api.projects.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateProjectRequest) => {
      const validated = api.projects.create.input.parse(data);
      const res = await fetch(api.projects.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create project");
      return api.projects.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] });
    },
  });
}

export function useUpvoteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.projects.upvote.path, { id });
      const res = await fetch(url, { 
        method: "POST", 
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to upvote project");
      return api.projects.upvote.responses[200].parse(await res.json());
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [api.projects.get.path, id] });
      queryClient.invalidateQueries({ queryKey: [api.projects.list.path] });
    },
  });
}

// ============================================
// COLLABORATIONS
// ============================================

export function useCollaborations() {
  return useQuery({
    queryKey: [api.collaborations.list.path],
    queryFn: async () => {
      const res = await fetch(api.collaborations.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch collaborations");
      return api.collaborations.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCollaboration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateCollabRequest) => {
      const validated = api.collaborations.create.input.parse(data);
      const res = await fetch(api.collaborations.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create collaboration request");
      return api.collaborations.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.collaborations.list.path] });
    },
  });
}

export function useUpdateCollaboration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: number } & UpdateCollabRequest) => {
      const url = buildUrl(api.collaborations.update.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update collaboration");
      return api.collaborations.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.collaborations.list.path] });
    },
  });
}
