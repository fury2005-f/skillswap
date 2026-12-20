import { api, homePath, useMe } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const CreatePost = () => {
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [pointsOffered, setPointsOffered] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const { data: catalog = [], isLoading: catalogLoading, error: catalogError } = useQuery({
    queryKey: ["skills-catalog"],
    queryFn: () => api<string[]>("/skills/catalog"),
  });

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!description.trim()) {
      toast({
        title: "Description required",
        description: "Please provide a description of what you need help with.",
        variant: "destructive"
      });
      return;
    }

    if (tags.length === 0) {
      toast({
        title: "Skill required",
        description: "Pick at least one skill from the list.",
        variant: "destructive"
      });
      return;
    }

    if (!pointsOffered || parseInt(pointsOffered) <= 0) {
      toast({
        title: "Points required",
        description: "Please offer a valid number of points.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      await api("/posts", { description, tags, points: Number(pointsOffered) });
      toast({ title: "Post created successfully!", description: `Posted with ${pointsOffered} points offered.` });
      queryClient.invalidateQueries();
      navigate(homePath());
    } catch (error) {
      setIsLoading(false);
      toast({ title: "Could not post", description: (error as Error).message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-12">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 lg:py-12">
        {/* Header */}
        <header className="mb-10 border-b pb-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">New request</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground md:text-4xl">Create Learning Request</h1>
          <p className="mt-2 max-w-prose text-muted-foreground">
            Describe what you need help with and connect with mentors in the community
          </p>
        </header>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-12">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-base">
                Description <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Textarea
                id="description"
                placeholder="Describe what you need help with. Be specific about your current level, what you're building, and what exactly you're struggling with..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                maxLength={1000}
                aria-required="true"
                className="resize-none"
              />
              <p className="text-right text-sm text-muted-foreground">{description.length}/1000 characters</p>
            </div>

            {/* Skills from catalog */}
            <fieldset className="space-y-3">
              <legend className="text-base font-medium leading-none">
                Skills <span className="text-destructive" aria-hidden="true">*</span>
              </legend>
              <p id="skills-hint" className="text-sm text-muted-foreground">
                Choose at least one skill. Only skills from our catalog can be used.
              </p>

              {catalogLoading ? (
                <p className="text-sm text-muted-foreground">Loading skills…</p>
              ) : catalogError ? (
                <p className="text-sm text-destructive">Could not load skills: {(catalogError as Error).message}</p>
              ) : catalog.length === 0 ? (
                <p className="text-sm text-muted-foreground">No skills available right now.</p>
              ) : (
                <div role="group" aria-describedby="skills-hint" className="flex flex-wrap gap-2">
                  {catalog.map((tag) => {
                    const pressed = tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={pressed}
                        onClick={() => toggleTag(tag)}
                        className={`rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                          pressed
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground hover:bg-secondary"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              )}
            </fieldset>

            {/* Points Offered */}
            <div className="space-y-2">
              <Label htmlFor="points" className="text-base">
                Points Offered <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <div className="relative max-w-xs">
                <Trophy aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warning" />
                <Input
                  id="points"
                  type="number"
                  inputMode="numeric"
                  placeholder="100"
                  value={pointsOffered}
                  onChange={(e) => setPointsOffered(e.target.value)}
                  aria-required="true"
                  className="pl-9"
                  min="1"
                  max="1000"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Offer points based on the complexity and time commitment expected.
                Current balance: <span className="font-semibold text-foreground">{me?.points ?? "…"} points</span>
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => navigate(homePath())}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creating Post..." : "Create Learning Request"}
              </Button>
            </div>
          </form>

          {/* Tips */}
          <aside aria-labelledby="tips-heading" className="h-fit rounded-2xl bg-secondary p-6 lg:sticky lg:top-24">
            <h2 id="tips-heading" className="text-lg font-semibold text-foreground">
              Tips for a great learning request
            </h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-sm text-muted-foreground">
              <li>Be specific about your current skill level and what you're building</li>
              <li>Clearly state what you're struggling with or what you want to learn</li>
              <li>Offer appropriate points - more complex topics deserve higher rewards</li>
              <li>Pick the skill from the list so the right mentors can find your request</li>
            </ul>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CreatePost;
