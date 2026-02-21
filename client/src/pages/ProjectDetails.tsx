import { useRoute } from "wouter";
import { useProject, useUpvoteProject, useCreateCollaboration } from "@/hooks/use-projects";
import { SdgIcon } from "@/components/SdgIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, MapPin, Calendar, Heart, Share2, Users, Send } from "lucide-react";
import { Link } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

export default function ProjectDetails() {
  const [match, params] = useRoute("/projects/:id");
  const id = params ? parseInt(params.id) : 0;
  
  const { data: project, isLoading } = useProject(id);
  const { mutate: upvote } = useUpvoteProject();
  const { mutateAsync: sendRequest, isPending: isRequesting } = useCreateCollaboration();
  const { toast } = useToast();
  const [requestOpen, setRequestOpen] = useState(false);
  const [message, setMessage] = useState("");

  if (isLoading) return <div className="p-8">Loading project details...</div>;
  if (!project) return <div className="p-8">Project not found</div>;

  const handleUpvote = () => {
    upvote(id);
    toast({
      title: "Upvoted!",
      description: "You've supported this project.",
    });
  };

  const handleCollaboration = async () => {
    try {
      await sendRequest({
        projectId: id,
        message,
      });
      toast({
        title: "Request Sent",
        description: "The project author will review your request.",
      });
      setRequestOpen(false);
      setMessage("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send request. Try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Link href="/projects" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Projects
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              {project.sdgs.map(sdg => (
                <SdgIcon key={sdg} id={sdg} size="sm" showLabel />
              ))}
            </div>
            <h1 className="text-4xl font-display font-bold text-foreground mb-4">
              {project.title}
            </h1>
            <div className="flex items-center gap-6 text-muted-foreground">
              <span className="flex items-center">
                <MapPin className="w-4 h-4 mr-2" /> {project.location}
              </span>
              <span className="flex items-center">
                <Calendar className="w-4 h-4 mr-2" /> 
                Created {new Date(project.createdAt!).toLocaleDateString()}
              </span>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>About this Project</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-lg leading-relaxed text-muted-foreground">
                {project.description}
              </p>
              
              <div className="space-y-3">
                <h3 className="font-semibold text-foreground">Skills Needed</h3>
                <div className="flex flex-wrap gap-2">
                  {project.skillsNeeded.map((skill, idx) => (
                    <span 
                      key={idx}
                      className="px-3 py-1 bg-secondary/10 text-secondary rounded-full text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-primary/20 shadow-lg shadow-primary/5">
            <CardContent className="pt-6 space-y-4">
              <Button 
                onClick={handleUpvote}
                variant="outline" 
                className="w-full h-12 text-lg gap-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
              >
                <Heart className="w-5 h-5" />
                Upvote ({project.upvotes})
              </Button>

              <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full h-12 text-lg gap-2 shadow-lg shadow-primary/25">
                    <Users className="w-5 h-5" />
                    Collaborate
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Join this Project</DialogTitle>
                    <DialogDescription>
                      Send a message to the author explaining how you can contribute.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <Textarea
                      placeholder="I have experience in..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={5}
                    />
                    <Button onClick={handleCollaboration} className="w-full" disabled={isRequesting}>
                      {isRequesting ? "Sending..." : "Send Request"} <Send className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Button variant="ghost" className="w-full gap-2">
                <Share2 className="w-4 h-4" /> Share Project
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                Project Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
                <span className="font-semibold text-lg capitalize">{project.status}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
