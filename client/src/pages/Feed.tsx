import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Clock, CheckCircle, ImageIcon } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { formatDistanceToNow } from "date-fns";

export default function Feed() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["/api/feed"],
    queryFn: async () => {
      const res = await fetch("/api/feed", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load feed");
      return res.json();
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (submissionId: number) => {
      const res = await fetch(`/api/feed/${submissionId}/like`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to like");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
    },
  });

  const items = data?.items || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Activity Feed</h1>
        <p className="text-muted-foreground mt-1">
          See approved impact submissions from the community.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-1/3 mb-3" />
                <div className="h-48 bg-muted rounded mb-3" />
                <div className="h-3 bg-muted rounded w-1/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <CheckCircle className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-1">No approved submissions yet</h3>
            <p className="text-muted-foreground text-sm">
              Be the first to submit proof of impact!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {items.map((item: any) => (
            <Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <CardContent className="p-0">
                {/* Image */}
                {item.imageUrl && (
                  <div className="relative bg-muted">
                    <img
                      src={item.imageUrl}
                      alt="Submission"
                      className="w-full max-h-80 object-cover"
                    />
                    <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Verified
                    </div>
                  </div>
                )}

                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {item.userId?.slice(0, 2).toUpperCase() || "U"}
                      </div>
                      <span className="font-medium text-foreground">
                        User #{item.userId?.slice(-6)}
                      </span>
                      <span>·</span>
                      <Clock className="w-3 h-3" />
                      <span>
                        {item.timestamp
                          ? formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })
                          : "recently"}
                      </span>
                    </div>

                    {user && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-red-500"
                        onClick={() => likeMutation.mutate(item.id)}
                      >
                        <Heart className="w-4 h-4 mr-1" />
                      </Button>
                    )}
                  </div>

                  {item.geoValid && (
                    <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Geo-verified location
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
