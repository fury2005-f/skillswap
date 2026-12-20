import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Award, ArrowRight } from "lucide-react";

const steps = [
  {
    n: "01",
    title: "Post a request",
    body: "Name the skill you want and the points you will offer for one session.",
  },
  {
    n: "02",
    title: "A mentor accepts",
    body: "Someone who already knows the skill picks up the request and sets a time.",
  },
  {
    n: "03",
    title: "Points change hands",
    body: "When the session is done, the agreed points move from the learner to the mentor.",
  },
];

const Index = () => {
  const navigate = useNavigate();

  // Check if user is authenticated (in real app, this would check auth state)
  useEffect(() => {
    // For demo purposes, redirect to auth page
    // In real app, check if user is logged in and redirect accordingly
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Award className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">SkillSwap</span>
        </div>
        <Button variant="ghost" onClick={() => navigate("/auth")}>
          Sign in
        </Button>
      </header>

      {/* Hero: left-aligned, asymmetric, request card offset to the right */}
      <section className="mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-6 sm:px-8 lg:grid-cols-12 lg:items-center lg:pt-14">
        <div className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 duration-700 lg:col-span-7">
          <p className="mb-6 inline-block bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">
            Peer-to-peer learning
          </p>
          <h1 className="text-[2.75rem] font-extrabold leading-[1.02] sm:text-7xl lg:text-8xl">
            Teach what you know. Learn what you don’t.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Post a request for a skill, offer points for it, and let a mentor who knows it take the
            session. Mentors earn points by teaching; learners spend them to learn.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" className="h-12 px-7 text-base" onClick={() => navigate("/auth")}>
              Get started
              <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-12 px-7 text-base"
              onClick={() => navigate("/feed")}
            >
              Browse learning opportunities
            </Button>
          </div>
        </div>

        {/* Concrete request card showing how points move */}
        <div className="relative motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 delay-150 duration-700 lg:col-span-5 lg:mt-12">
          <div aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-lg bg-accent" />
          <aside
            aria-label="Example request showing points moving from learner to mentor"
            className="relative rounded-lg border border-border bg-card p-6 text-card-foreground sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Example request
              </p>
              <span className="bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                Accepted
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-bold leading-tight">Guitar: open chords</h3>
            <p className="mt-1 text-sm text-muted-foreground">One session, 30 points offered</p>

            <div className="mt-6 flex items-stretch gap-3">
              <div className="flex-1 bg-warning p-4 text-foreground">
                <p className="text-xs font-semibold uppercase tracking-wide">Learner pays</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">−30 pts</p>
              </div>
              <div className="flex items-center text-muted-foreground" aria-hidden="true">
                <ArrowRight className="h-5 w-5" />
              </div>
              <div className="flex-1 bg-primary p-4 text-primary-foreground">
                <p className="text-xs font-semibold uppercase tracking-wide">Mentor earns</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-accent">+30 pts</p>
              </div>
            </div>

            <ol className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm">
              <li className="flex justify-between gap-4">
                <span className="text-muted-foreground">Requested</span>
                <span className="font-semibold">Done</span>
              </li>
              <li className="flex justify-between gap-4">
                <span className="text-muted-foreground">Mentor accepted</span>
                <span className="font-semibold">Done</span>
              </li>
              <li className="flex justify-between gap-4">
                <span className="text-muted-foreground">Session completed</span>
                <span className="font-semibold text-success">Waiting</span>
              </li>
            </ol>
          </aside>
        </div>
      </section>

      {/* How it works: flat colour block */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <h2 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">How the points move</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step) => (
              <li key={step.n} className="border-t border-primary-foreground/25 pt-6">
                <span className="text-sm font-bold tabular-nums text-accent">{step.n}</span>
                <h3 className="mt-3 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-primary-foreground/80">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-8 text-sm text-muted-foreground sm:px-8">
        SkillSwap, peer-to-peer learning.
      </footer>
    </div>
  );
};

export default Index;
