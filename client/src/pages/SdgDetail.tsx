import { useRoute, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SDG_LIST } from "@shared/sdgData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ArrowLeft, MapPin, Upload, CheckCircle, Loader2, ImageIcon, Calendar } from "lucide-react";
import { useState, useRef } from "react";

const SDG_COLORS: Record<number, string> = {
  1: "#E5243B", 2: "#DDA63A", 3: "#4C9F38", 4: "#C5192D",
  5: "#FF3A21", 6: "#26BDE2", 7: "#FCC30B", 8: "#A21942",
  9: "#FD6925", 10: "#DD1367", 11: "#FD9D24", 12: "#BF8B2E",
  13: "#3F7E44", 14: "#0A97D9", 15: "#56C02B", 16: "#00689D",
  17: "#19486A",
};

const SDG_ICONS: Record<number, string> = {
  1: "🏠", 2: "🍽️", 3: "❤️", 4: "📚", 5: "⚖️", 6: "💧", 7: "⚡",
  8: "💼", 9: "🏗️", 10: "🤝", 11: "🏙️", 12: "♻️", 13: "🌍",
  14: "🐟", 15: "🌳", 16: "☮️", 17: "🤲",
};

export default function SdgDetail() {
  const [, params] = useRoute("/sdgs/:id");
  const sdgId = params ? parseInt(params.id) : 0;
  const sdg = SDG_LIST.find(s => s.id === sdgId);
  const color = SDG_COLORS[sdgId] || "#333";
  const icon = SDG_ICONS[sdgId] || "🌱";
  const { user } = useAuth();

  const { data: projects, isLoading } = useQuery({
    queryKey: ["/api/sdgs", sdgId, "projects"],
    queryFn: async () => {
      const res = await fetch(`/api/sdgs/${sdgId}/projects`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!sdgId,
  });

  if (!sdg) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">SDG Not Found</h2>
          <Link href="/sdgs" className="text-primary hover:underline">Back to SDGs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Link href="/sdgs" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to SDGs
      </Link>

      {/* SDG Header */}
      <div className="relative overflow-hidden rounded-2xl border" style={{ borderColor: color + '40' }}>
        <div className="absolute inset-0 opacity-5" style={{ backgroundColor: color }} />
        <div className="relative p-8 md:p-10">
          <div className="flex items-start gap-6">
            <div
              className="flex items-center justify-center w-20 h-20 rounded-2xl text-white font-bold text-2xl shadow-lg flex-shrink-0"
              style={{ backgroundColor: color }}
            >
              {sdg.id}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">{icon}</span>
                <Badge variant="outline" style={{ borderColor: color, color: color }}>
                  SDG {sdg.id}
                </Badge>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
                {sdg.title}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {sdg.description}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Section */}
      <div>
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <MapPin className="w-6 h-6 text-primary" />
          Available Projects
        </h2>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {(projects || []).map((project: any) => (
              <ProjectCard
                key={project.id}
                project={project}
                sdg={sdg}
                color={color}
                isLoggedIn={!!user}
              />
            ))}

            {(!projects || projects.length === 0) && (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  No projects available for this SDG yet.
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ProjectCard({ project, sdg, color, isLoggedIn }: {
  project: any;
  sdg: any;
  color: string;
  isLoggedIn: boolean;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const participateMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`/api/sdg-projects/${project.id}/participate`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to submit");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Proof Submitted! ✅",
        description: "Your participation proof has been submitted for review. You'll be notified once it's approved.",
      });
      setDialogOpen(false);
      setSelectedFile(null);
      setPreview(null);
      queryClient.invalidateQueries({ queryKey: ["/api/my-submissions"] });
    },
    onError: (err: Error) => {
      toast({
        title: "Submission Failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (selectedFile) {
      participateMutation.mutate(selectedFile);
    }
  };

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg group">
      <div className="h-1 w-full" style={{ backgroundColor: color }} />
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row md:items-start gap-6">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
              {project.title}
            </h3>
            <p className="text-muted-foreground mb-4 leading-relaxed">
              {project.description}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 mr-1.5 text-primary" />
                {project.location}
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="w-4 h-4 mr-1.5 text-primary" />
                {new Date(project.createdAt).toLocaleDateString()}
              </div>
              <Badge variant="outline" style={{ borderColor: color, color: color }}>
                SDG {sdg.id}
              </Badge>
            </div>
          </div>

          <div className="flex-shrink-0">
            {isLoggedIn ? (
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="lg"
                    className="gap-2 shadow-lg px-6 font-semibold"
                    style={{ backgroundColor: color, borderColor: color }}
                  >
                    <Upload className="w-4 h-4" />
                    Participate
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Submit Proof of Participation</DialogTitle>
                    <DialogDescription>
                      Upload an image showing your participation in "{project.title}".
                      This will be reviewed by an administrator.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-2">
                    {/* Image upload area */}
                    <div
                      className="relative border-2 border-dashed border-border/60 rounded-xl p-6 text-center cursor-pointer
                        hover:border-primary/50 hover:bg-primary/5 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {preview ? (
                        <div className="space-y-3">
                          <img
                            src={preview}
                            alt="Preview"
                            className="w-full max-h-48 object-cover rounded-lg"
                          />
                          <p className="text-sm text-muted-foreground">
                            {selectedFile?.name}
                          </p>
                        </div>
                      ) : (
                        <div className="py-4">
                          <ImageIcon className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
                          <p className="text-sm font-medium text-muted-foreground">
                            Click to upload proof image
                          </p>
                          <p className="text-xs text-muted-foreground/60 mt-1">
                            JPEG, PNG or WebP (max 5MB)
                          </p>
                        </div>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </div>

                    <Button
                      className="w-full h-11 font-semibold"
                      onClick={handleSubmit}
                      disabled={!selectedFile || participateMutation.isPending}
                      style={{ backgroundColor: color }}
                    >
                      {participateMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Submit Proof
                        </>
                      )}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            ) : (
              <Link href="/login">
                <Button size="lg" variant="outline" className="gap-2">
                  Login to Participate
                </Button>
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
