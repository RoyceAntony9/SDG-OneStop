import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Award, Download, Calendar, ExternalLink, ArrowRight } from "lucide-react";

const SDG_COLORS: Record<number, string> = {
  1: "#E5243B", 2: "#DDA63A", 3: "#4C9F38", 4: "#C5192D",
  5: "#FF3A21", 6: "#26BDE2", 7: "#FCC30B", 8: "#A21942",
  9: "#FD6925", 10: "#DD1367", 11: "#FD9D24", 12: "#BF8B2E",
  13: "#3F7E44", 14: "#0A97D9", 15: "#56C02B", 16: "#00689D",
  17: "#19486A",
};

export default function MyCertificates() {
  const { data: certificates, isLoading } = useQuery({
    queryKey: ["/api/my-certificates"],
    queryFn: async () => {
      const res = await fetch("/api/my-certificates", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Award className="w-8 h-8 text-primary" />
          My Certificates
        </h1>
        <p className="text-muted-foreground mt-1">
          Download and share your certificates of participation.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map(i => (
            <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : (certificates || []).length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Award className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Certificates Yet</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Certificates are issued when your participation proofs are approved.
            </p>
            <Link href="/sdgs">
              <a className="inline-flex items-center gap-1 text-primary hover:underline font-medium text-sm">
                Explore SDG Projects <ArrowRight className="w-4 h-4" />
              </a>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(certificates || []).map((cert: any) => {
            const sdgColor = cert.sdg ? SDG_COLORS[cert.sdg.id] || "#333" : "#3b82f6";

            return (
              <Card
                key={cert.id}
                className="overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 group"
              >
                {/* Color bar */}
                <div className="h-2 w-full" style={{ backgroundColor: sdgColor }} />

                <CardContent className="p-6">
                  {/* Certificate Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-md"
                        style={{ backgroundColor: sdgColor }}
                      >
                        {cert.sdg ? cert.sdg.id : "🌍"}
                      </div>
                      <div>
                        <h3 className="font-bold text-base">
                          {cert.project?.title || "Certificate"}
                        </h3>
                        {cert.sdg && (
                          <p className="text-xs text-muted-foreground">
                            SDG {cert.sdg.id}: {cert.sdg.title}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge className="bg-green-50 text-green-700 border-green-200" variant="outline">
                      Verified ✓
                    </Badge>
                  </div>

                  {/* Location & Date */}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    {cert.project?.location && (
                      <span className="flex items-center gap-1">
                        📍 {cert.project.location}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(cert.issuedAt).toLocaleDateString("en-US", {
                        year: "numeric", month: "long", day: "numeric"
                      })}
                    </span>
                  </div>

                  {/* Certificate ID */}
                  <div className="text-xs text-muted-foreground/60 font-mono mb-4 truncate">
                    ID: {cert.certificateHash?.slice(0, 16) || cert.id}...
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <a
                      href={cert.certificateUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1"
                    >
                      <Button variant="outline" className="w-full gap-2 h-10">
                        <ExternalLink className="w-4 h-4" />
                        View
                      </Button>
                    </a>
                    <a
                      href={cert.certificateUrl}
                      download
                      className="flex-1"
                    >
                      <Button className="w-full gap-2 h-10" style={{ backgroundColor: sdgColor }}>
                        <Download className="w-4 h-4" />
                        Download
                      </Button>
                    </a>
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
