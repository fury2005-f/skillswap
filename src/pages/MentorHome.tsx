import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useState } from "react";
import { api, useMe } from "@/lib/api";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PostCard from "@/components/common/PostCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Award, Lock } from "lucide-react";

const MentorHome = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [hidden, setHidden] = useState<string[]>([]);
  const { data: me } = useMe();
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["posts"],
    queryFn: () => api<any[]>("/posts"),
  });

  const mentorTags: string[] = me?.verified ?? [];
  const open = posts.filter((p) => !p.mine && p.status === "open" && !hidden.includes(p.id));
  const eligible = open.filter((p) => p.eligible !== false);
  const locked = open.filter((p) => p.eligible === false);

  const handleAccept = async (postId: string) => {
    try {
      await api(`/posts/${postId}/accept`, {});
      toast({ title: "Request accepted", description: "A mentoring session has been created." });
      queryClient.invalidateQueries();
    } catch (err) {
      toast({ title: "Could not accept", description: (err as Error).message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-12">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 lg:py-12">
        {/* Mentor desk header */}
        <header className="mb-8 rounded-3xl border-2 border-primary/30 bg-primary/5 p-6 sm:p-8">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-primary">
            <Award aria-hidden="true" className="h-4 w-4" />
            Mentor desk
          </p>
          <h1 className="mt-2 text-3xl font-bold text-foreground md:text-4xl">Help someone grow</h1>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Your mentor tags:</span>
            {mentorTags.length === 0 ? (
              <span className="text-sm text-muted-foreground">none yet</span>
            ) : (
              mentorTags.map((tag) => (
                <Badge key={tag} className="bg-primary text-primary-foreground">
                  {tag}
                </Badge>
              ))
            )}
          </div>
        </header>

        {mentorTags.length === 0 && (
          <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-dashed p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-foreground">Get your first mentor tag</p>
              <p className="text-sm text-muted-foreground">
                Pass a short test on a skill you know to unlock requests for it.
              </p>
            </div>
            <Button asChild>
              <Link to="/skills">Take a skill test</Link>
            </Button>
          </div>
        )}

        {/* Requests you can accept */}
        <section aria-labelledby="open-requests" className="min-w-0">
          <div className="flex items-baseline justify-between border-b pb-3">
            <h2 id="open-requests" className="text-xl font-semibold text-foreground">
              Requests you can take
            </h2>
            <p className="text-sm text-muted-foreground">{eligible.length} open</p>
          </div>

          {isLoading ? (
            <div aria-busy="true" aria-label="Loading requests" className="mt-6 animate-pulse h-28 rounded-2xl bg-muted" />
          ) : eligible.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
              No open requests match your mentor tags right now.
            </p>
          ) : (
            <ul className="divide-y">
              {eligible.map((post) => (
                <li key={post.id}>
                  <PostCard
                    post={post}
                    onAccept={handleAccept}
                    onDecline={(id) => setHidden((prev) => [...prev, id])}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Locked requests */}
        {locked.length > 0 && (
          <section aria-labelledby="locked-requests" className="mt-12 min-w-0">
            <div className="flex items-center gap-2 border-b pb-3">
              <Lock aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
              <h2 id="locked-requests" className="text-xl font-semibold text-foreground">
                Locked requests
              </h2>
            </div>
            <ul className="divide-y">
              {locked.map((post) => (
                <li key={post.id} className="opacity-80">
                  <PostCard post={post} showActions={true} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default MentorHome;
