import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  BarChart3, Users, FileCheck, Shield, Plus, CheckCircle, XCircle,
  QrCode, MapPin, Loader2, ImageIcon, Clock, Award
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const SDG_COLORS: Record<number, string> = {
  1: "#E5243B", 2: "#DDA63A", 3: "#4C9F38", 4: "#C5192D",
  5: "#FF3A21", 6: "#26BDE2", 7: "#FCC30B", 8: "#A21942",
  9: "#FD6925", 10: "#DD1367", 11: "#FD9D24", 12: "#BF8B2E",
  13: "#3F7E44", 14: "#0A97D9", 15: "#56C02B", 16: "#00689D",
  17: "#19486A",
};

function CreateActivityDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: "", description: "", lat: "", lng: "", radius: "200",
    date: "", sdgGoal: "13",
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          radius: Number(form.radius),
          sdgGoal: Number(form.sdgGoal),
        }),
        credentials: "include",
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.message); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setOpen(false);
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="w-4 h-4 mr-2" /> Create Activity</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Activity</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Beach Cleanup Drive" />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe the activity..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Latitude</Label><Input value={form.lat} onChange={e => setForm({...form, lat: e.target.value})} placeholder="12.9716" /></div>
            <div className="space-y-2"><Label>Longitude</Label><Input value={form.lng} onChange={e => setForm({...form, lng: e.target.value})} placeholder="77.5946" /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2"><Label>Radius (m)</Label><Input type="number" value={form.radius} onChange={e => setForm({...form, radius: e.target.value})} /></div>
            <div className="space-y-2"><Label>SDG Goal</Label><Input type="number" min="1" max="17" value={form.sdgGoal} onChange={e => setForm({...form, sdgGoal: e.target.value})} /></div>
            <div className="space-y-2"><Label>Date</Label><Input type="datetime-local" value={form.date} onChange={e => setForm({...form, date: e.target.value})} /></div>
          </div>
          <Button className="w-full" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
            {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Create & Generate QR
          </Button>
          {createMutation.isError && <p className="text-destructive text-sm">{(createMutation.error as Error).message}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: async () => {
      const res = await fetch("/api/admin/stats", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  // Fetch SDG-pipeline pending submissions (enriched with project/sdg/user info)
  const { data: sdgPendingSubmissions } = useQuery({
    queryKey: ["/api/sdg-submissions/pending"],
    queryFn: async () => {
      const res = await fetch("/api/sdg-submissions/pending", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  // Fetch all SDG submissions for history
  const { data: allSdgSubmissions } = useQuery({
    queryKey: ["/api/sdg-submissions/all"],
    queryFn: async () => {
      const res = await fetch("/api/sdg-submissions/all", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: allActivities } = useQuery({
    queryKey: ["/api/activities"],
    queryFn: async () => {
      const res = await fetch("/api/activities", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: adminUsers } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: async () => {
      const res = await fetch("/api/admin/users", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  // SDG simplified review mutation
  const sdgReviewMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await fetch(`/api/sdg-submissions/${id}/review`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Review failed");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sdg-submissions/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sdg-submissions/all"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
  });

  if (user?.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <Shield className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Admin Access Required</h2>
            <p className="text-muted-foreground text-sm">You don't have permission to access this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingCount = (sdgPendingSubmissions || []).length;
  const approvedCount = (allSdgSubmissions || []).filter((s: any) => s.status === "approved").length;
  const rejectedCount = (allSdgSubmissions || []).filter((s: any) => s.status === "rejected").length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="w-7 h-7 text-primary" /> Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Manage submissions, review proofs, and monitor the platform.</p>
        </div>
        <CreateActivityDialog />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="w-6 h-6 text-amber-600 mx-auto mb-1" />
            <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
            <div className="text-xs text-muted-foreground">Pending Reviews</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
            <div className="text-2xl font-bold text-green-600">{approvedCount}</div>
            <div className="text-xs text-muted-foreground">Approved</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <XCircle className="w-6 h-6 text-red-600 mx-auto mb-1" />
            <div className="text-2xl font-bold text-red-600">{rejectedCount}</div>
            <div className="text-xs text-muted-foreground">Rejected</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="w-6 h-6 text-primary mx-auto mb-1" />
            <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
            <div className="text-xs text-muted-foreground">Users</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="pending">
        <TabsList>
          <TabsTrigger value="pending" className="gap-1">
            <Clock className="w-3.5 h-3.5" />
            Pending ({pendingCount})
          </TabsTrigger>
          <TabsTrigger value="all">All Submissions</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>

        {/* Pending Submissions */}
        <TabsContent value="pending" className="mt-6">
          <div className="space-y-4">
            {pendingCount === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-400" />
                  <p className="font-medium">All caught up!</p>
                  <p className="text-sm">No pending submissions to review.</p>
                </CardContent>
              </Card>
            ) : (
              (sdgPendingSubmissions || []).map((sub: any) => (
                <SubmissionReviewCard
                  key={sub.id}
                  sub={sub}
                  onReview={(id, status) => sdgReviewMutation.mutate({ id, status })}
                  isPending={sdgReviewMutation.isPending}
                />
              ))
            )}
          </div>
        </TabsContent>

        {/* All Submissions */}
        <TabsContent value="all" className="mt-6">
          <div className="space-y-4">
            {(allSdgSubmissions || []).length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  No submissions yet.
                </CardContent>
              </Card>
            ) : (
              (allSdgSubmissions || []).map((sub: any) => (
                <SubmissionReviewCard
                  key={sub.id}
                  sub={sub}
                  onReview={(id, status) => sdgReviewMutation.mutate({ id, status })}
                  isPending={sdgReviewMutation.isPending}
                  showActions={sub.status === "pending"}
                />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="activities" className="mt-6">
          <div className="space-y-4">
            {(allActivities || []).map((a: any) => (
              <Card key={a.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{a.title}</h4>
                    <p className="text-sm text-muted-foreground">{a.description?.slice(0, 80)}...</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="outline">SDG {a.sdgGoal}</Badge>
                      <Badge variant={a.status === 'active' ? 'default' : 'secondary'}>{a.status}</Badge>
                    </div>
                  </div>
                  {a.qrCodeUrl && (
                    <a href={a.qrCodeUrl} target="_blank" rel="noreferrer">
                      <QrCode className="w-10 h-10 text-primary" />
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <Card>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-muted-foreground">
                    <th className="p-3">Email</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Trust</th>
                    <th className="p-3">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {(adminUsers || []).map((u: any) => (
                    <tr key={u.id} className="border-b last:border-0 text-sm">
                      <td className="p-3 font-medium">{u.email}</td>
                      <td className="p-3">{u.firstName} {u.lastName}</td>
                      <td className="p-3"><Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>{u.role}</Badge></td>
                      <td className="p-3">{u.trustScore}</td>
                      <td className="p-3">{u.totalPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SubmissionReviewCard({ sub, onReview, isPending, showActions = true }: {
  sub: any;
  onReview: (id: number, status: string) => void;
  isPending: boolean;
  showActions?: boolean;
}) {
  const sdgColor = sub.sdg ? SDG_COLORS[sub.sdg.id] || "#3b82f6" : "#3b82f6";

  const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
    pending: { label: "Pending", color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
    approved: { label: "Approved", color: "text-green-600", bg: "bg-green-50 border-green-200" },
    rejected: { label: "Rejected", color: "text-red-600", bg: "bg-red-50 border-red-200" },
  };
  const sc = statusConfig[sub.status] || statusConfig.pending;

  return (
    <Card className="overflow-hidden">
      <div className="h-1 w-full" style={{ backgroundColor: sdgColor }} />
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Proof image */}
          {sub.imageUrl && (
            <a href={sub.imageUrl} target="_blank" rel="noreferrer" className="flex-shrink-0">
              <img
                src={sub.imageUrl}
                alt="Proof"
                className="w-24 h-24 object-cover rounded-lg border hover:opacity-80 transition-opacity"
              />
            </a>
          )}

          <div className="flex-1 min-w-0">
            {/* Project + SDG info */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="min-w-0">
                <h4 className="font-semibold text-sm truncate">
                  {sub.project?.title || `Submission #${sub.id}`}
                </h4>
                {sub.sdg && (
                  <p className="text-xs text-muted-foreground">
                    SDG {sub.sdg.id}: {sub.sdg.title}
                  </p>
                )}
              </div>
              <Badge variant="outline" className={`${sc.bg} ${sc.color} flex-shrink-0`}>
                {sc.label}
              </Badge>
            </div>

            {/* User + metadata */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
              <span className="font-medium text-foreground">{sub.userName}</span>
              {sub.project?.location && (
                <span className="flex items-center gap-0.5">
                  <MapPin className="w-3 h-3" /> {sub.project.location}
                </span>
              )}
              <span>{new Date(sub.timestamp).toLocaleDateString()}</span>
            </div>

            {/* Actions */}
            {showActions && sub.status === "pending" && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="gap-1"
                  onClick={() => onReview(sub.id, "approved")}
                  disabled={isPending}
                >
                  <CheckCircle className="w-3.5 h-3.5" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="gap-1"
                  onClick={() => onReview(sub.id, "rejected")}
                  disabled={isPending}
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
