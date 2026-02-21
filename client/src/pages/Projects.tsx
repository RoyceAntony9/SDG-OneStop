import { useProjects } from "@/hooks/use-projects";
import { Link, useSearch } from "wouter";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SdgIcon } from "@/components/SdgIcon";
import { CreateProjectDialog } from "@/components/CreateProjectDialog";
import { Search, MapPin, Users, Heart } from "lucide-react";
import { useState } from "react";
import { clsx } from "clsx";

export default function Projects() {
  const search = useSearch();
  const searchParams = new URLSearchParams(search);
  const sdgFilter = searchParams.get("sdg") ? Number(searchParams.get("sdg")) : undefined;
  
  const { data: projects, isLoading } = useProjects(sdgFilter);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProjects = projects?.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SDG Projects</h1>
          <p className="text-muted-foreground mt-1">
            Discover impactful initiatives and find opportunities to collaborate.
          </p>
        </div>
        <CreateProjectDialog />
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            placeholder="Search projects..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        {sdgFilter && (
          <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-lg text-sm font-medium">
            Filtering by SDG {sdgFilter}
            <Link href="/projects" className="ml-2 hover:text-primary/80">✕</Link>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects?.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <div className="group h-full bg-card hover:bg-accent/5 border rounded-2xl p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-1">
                    {project.sdgs.slice(0, 3).map(sdg => (
                      <SdgIcon key={sdg} id={sdg} size="sm" />
                    ))}
                    {project.sdgs.length > 3 && (
                      <div className="w-6 h-6 rounded-lg bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground">
                        +{project.sdgs.length - 3}
                      </div>
                    )}
                  </div>
                  <div className={clsx(
                    "px-2.5 py-0.5 rounded-full text-xs font-medium",
                    project.status === 'ongoing' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
                  )}>
                    {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                  </div>
                </div>

                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                  {project.title}
                </h3>
                
                <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-1">
                  {project.description}
                </p>

                <div className="space-y-3 pt-4 border-t border-border/50">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4 mr-2" />
                    {project.location}
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <Users className="w-4 h-4 mr-2" />
                      Skills needed
                    </div>
                    <span className="font-medium text-foreground">{project.skillsNeeded.length}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center text-red-500 font-medium text-sm">
                      <Heart className="w-4 h-4 mr-1 fill-current" />
                      {project.upvotes}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(project.createdAt!).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
          
          {filteredProjects?.length === 0 && (
            <div className="col-span-full text-center py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                <Search className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">No projects found</h3>
              <p className="text-muted-foreground">Try adjusting your search filters</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
