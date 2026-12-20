import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PostCard from "@/components/common/PostCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Clock, Plus } from "lucide-react";

const LearnerHome = () => {
  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["posts"],
    queryFn: () => api<any[]>("/posts"),
  });
  const { data: sessions = [] } = useQuery({
    queryKey: ["sessions"],
    queryFn: () => api<any[]>("/sessions"),
  });

  const myRequests = posts.filter((post) => post.mine);
  const activeLearning = sessions.filter((s) => s.role === "learner" && s.status === "active");

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-12">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 lg:py-12">
        {/* Call to action */}
        <section
          aria-labelledby="learner-cta"
          className="flex flex-col gap-6 rounded-3xl bg-primary p-8 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-10"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold uppercase tracking-widest opacity-80">Learner</p>
            <h1 id="learner-cta" className="mt-2 text-3xl font-bold md:text-5xl">
              Stuck on something?
            </h1>
            <p className="mt-3 max-w-prose opacity-90">
              Post what you need help with and a verified mentor can accept it.
            </p>
          </div>
          <Button asChild size="lg" variant="secondary" className="h-14 w-full px-8 text-lg sm:w-auto">
            <Link to="/create-post">
              <Plus aria-hidden="true" className="mr-2 h-5 w-5" />
              Ask for help
            </Link>
          </Button>
        </section>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-12">
          {/* My requests */}
          <section aria-labelledby="my-requests" className="min-w-0">
            <div className="flex items-baseline justify-between border-b pb-3">
              <h2 id="my-requests" className="text-xl font-semibold text-foreground">
                My requests
              </h2>
              <p className="text-sm text-muted-foreground">{myRequests.length} total</p>
            </div>

            {postsLoading ? (
              <div aria-busy="true" aria-label="Loading requests" className="mt-6 animate-pulse space-y-4">
                <div className="h-28 rounded-2xl bg-muted" />
              </div>
            ) : myRequests.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed p-10 text-center">
                <p className="mb-4 text-muted-foreground">You have not asked for help yet.</p>
                <Button asChild>
                  <Link to="/create-post">Create your first request</Link>
                </Button>
              </div>
            ) : (
              <ul className="divide-y">
                {myRequests.map((post) => (
                  <li key={post.id}>
                    <PostCard post={post} showActions={false} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Active learning sessions summary */}
          <aside aria-labelledby="learning-now" className="h-fit rounded-2xl bg-secondary p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3">
              <h2 id="learning-now" className="text-lg font-semibold text-foreground">
                Learning now
              </h2>
              <Badge variant="outline" className="tabular-nums">
                {activeLearning.length}
              </Badge>
            </div>

            {activeLearning.length === 0 ? (
              <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <Clock aria-hidden="true" className="h-4 w-4" />
                No active learning sessions.
              </p>
            ) : (
              <ul className="mt-4 space-y-2 text-sm">
                {activeLearning.slice(0, 3).map((s) => (
                  <li key={s.id} className="truncate text-foreground">
                    {s.skill} <span className="text-muted-foreground">with {s.mentorName}</span>
                  </li>
                ))}
              </ul>
            )}

            <Link
              to="/sessions"
              className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              View my sessions
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default LearnerHome;
