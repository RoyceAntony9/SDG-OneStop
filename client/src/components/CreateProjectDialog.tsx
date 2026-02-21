import { useState } from "react";
import { useCreateProject } from "@/hooks/use-projects";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertProjectSchema } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SdgIcon } from "./SdgIcon";
import { clsx } from "clsx";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = insertProjectSchema.extend({
  sdgs: z.array(z.coerce.number()).min(1, "Select at least one SDG"),
  skillsNeeded: z.string().transform(str => str.split(',').map(s => s.trim()).filter(s => s.length > 0)).or(z.array(z.string())),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { mutateAsync: createProject, isPending } = useCreateProject();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      sdgs: [],
      skillsNeeded: [],
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      // Ensure skillsNeeded is array of strings (zod transform handles split, but type safety is key)
      const skillsArray = Array.isArray(values.skillsNeeded) 
        ? values.skillsNeeded 
        : (values.skillsNeeded as unknown as string).split(',').map(s => s.trim());

      await createProject({
        ...values,
        skillsNeeded: skillsArray,
      });
      
      toast({
        title: "Project created!",
        description: "Your initiative has been published successfully.",
      });
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create project. Please try again.",
        variant: "destructive",
      });
    }
  };

  const toggleSdg = (id: number) => {
    const current = form.getValues("sdgs");
    if (current.includes(id)) {
      form.setValue("sdgs", current.filter(s => s !== id));
    } else {
      form.setValue("sdgs", [...current, id]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40">
          <Plus className="w-4 h-4" />
          Create Project
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Launch a New Initiative</DialogTitle>
          <DialogDescription>
            Share your project with the community to find collaborators and track impact.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Community Garden for Zero Hunger" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe the goals and impact of your project..." 
                      className="min-h-[100px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="City, Country or Remote" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="skillsNeeded"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Skills Needed</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Comma separated: Coding, Design, Marketing" 
                        {...field} 
                        value={Array.isArray(field.value) ? field.value.join(', ') : field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    </FormControl>
                    <FormDescription>Separate skills with commas</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="sdgs"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target SDGs</FormLabel>
                  <div className="grid grid-cols-6 sm:grid-cols-9 gap-2 mt-2">
                    {Array.from({ length: 17 }, (_, i) => i + 1).map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleSdg(id)}
                        className={clsx(
                          "flex flex-col items-center justify-center p-1 rounded-lg transition-all",
                          field.value.includes(id) 
                            ? "ring-2 ring-primary bg-primary/10 scale-110" 
                            : "opacity-50 hover:opacity-100"
                        )}
                      >
                        <SdgIcon id={id} size="sm" />
                      </button>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating..." : "Create Project"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
