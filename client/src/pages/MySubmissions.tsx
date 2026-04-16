import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Clock, CheckCircle, XCircle, ImageIcon, MapPin, ArrowRight } from "lucide-react";

const STATUS_CONFIG = {
  pending: { label: "Pending Review", icon: Clock, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
  approved: { label: "Approved", icon: CheckCircle, color: "text-green-600", bg: "bg-green-50 border-green-200" },
  rejected: { label: "Rejected", icon: XCircle, color: "text-red-600", bg: "bg-red-50 border-red-200" },
};

export default function MySubmissions() {
  const { data: submissions, isLoading } = useQuery({
    queryKey: ["/api/my-submissions"],
    queryFn: async () => {
      const res = await fetch("/api/my-submissions", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Submissions</h1>
        <p className="text-muted-foreground mt-1">
          Track the status of your participation proofs.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : (submissions || []).length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <ImageIcon className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Submissions Yet</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Start participating in SDG projects to see your submissions here.
            </p>
            <Link href="/sdgs">
              <a className="inline-flex items-center gap-1 text-primary hover:underline font-medium text-sm">
                Browse SDG Projects <ArrowRight className="w-4 h-4" />
              </a>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {(submissions || []).map((sub: any) => {
            const statusConf = STATUS_CONFIG[sub.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
            const StatusIcon = statusConf.icon;

            return (
              <Card key={sub.id} className="overflow-hidden transition-all duration-200 hover:shadow-md">
                <CardContent className="p-0">
                  <div className="flex gap-0">
                    {/* Image thumbnail */}
                    {sub.imageUrl && (
                      <div className="w-28 md:w-36 flex-shrink-0">
                        <img
                          src={sub.imageUrl}
                          alt="Proof"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex-1 p-4 md:p-5 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="min-w-0">
                          <h3 className="font-bold text-base truncate">
                            {sub.project?.title || `Submission #${sub.id}`}
                          </h3>
                          {sub.sdg && (
                            <p className="text-sm text-muted-foreground mt-0.5">
                              SDG {sub.sdg.id}: {sub.sdg.title}
                            </p>
                          )}
                        </div>
                        <Badge variant="outline" className={`${statusConf.bg} ${statusConf.color} flex-shrink-0 gap-1`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusConf.label}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-3">
                        {sub.project?.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {sub.project.location}
                          </span>
                        )}
                        <span>
                          Submitted {new Date(sub.timestamp).toLocaleDateString()}
                        </span>
                      </div>

                      {sub.status === "approved" && (
                        <div className="mt-3">
                          <Link href="/my-certificates">
                            <a className="inline-flex items-center gap-1 text-primary hover:underline text-xs font-medium">
                              View Certificate <ArrowRight className="w-3 h-3" />
                            </a>
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
