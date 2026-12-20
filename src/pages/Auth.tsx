import { api, homePath, type Mode } from "@/lib/api";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Award, Mail, User, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const Chip = ({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onClick}
    className={cn(
      "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      pressed ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
    )}
  >
    {children}
  </button>
);

const ModeChooser = ({ value, onChange }: { value: Mode; onChange: (mode: Mode) => void }) => (
  <div className="space-y-2">
    <p id="mode-label" className="text-sm font-medium">I want to</p>
    <div role="group" aria-labelledby="mode-label" className="flex gap-2">
      <Chip pressed={value === "learner"} onClick={() => onChange("learner")}>Learn</Chip>
      <Chip pressed={value === "mentor"} onClick={() => onChange("mentor")}>Mentor</Chip>
    </div>
  </div>
);

const finishAuth = (token: string, mode: Mode, next?: string) => {
  localStorage.setItem("token", token);
  localStorage.setItem("mode", mode); // set before homePath() reads it
  window.location.href = next ?? homePath();
};

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<Mode>("learner");
  const [skills, setSkills] = useState<string[]>([]);
  const { toast } = useToast();

  const { data: catalog = [], isError: catalogError } = useQuery({
    queryKey: ["skills-catalog"],
    queryFn: () => api<string[]>("/skills/catalog"),
  });

  const toggleSkill = (skill: string) =>
    setSkills((current) => (current.includes(skill) ? current.filter((s) => s !== skill) : [...current, skill]));

  const handleAuth = async (event: React.FormEvent, type: "login" | "signup") => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const form = new FormData(event.target as HTMLFormElement);
      const fields = Object.fromEntries(form);
      const body = type === "signup" ? { ...fields, skills } : fields;
      const { token } = await api(`/auth/${type}`, body);
      const next = type === "signup" && mode === "mentor" && skills.length > 0 ? "/skills" : undefined;
      finishAuth(token, mode, next);
    } catch (error) {
      setIsLoading(false);
      toast({ title: "Could not sign in", description: (error as Error).message, variant: "destructive" });
    }
  };

  const tryDemo = async () => {
    setIsLoading(true);
    try {
      const { token } = await api("/auth/login", { email: "demo@skillswap.test", password: "skillswap-demo" });
      finishAuth(token, "mentor");
    } catch (error) {
      setIsLoading(false);
      toast({ title: "Could not sign in", description: (error as Error).message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel: flat colour block with the pitch */}
      <aside className="bg-primary px-6 py-10 text-primary-foreground sm:px-10 lg:flex lg:flex-col lg:justify-between lg:px-14 lg:py-14">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-accent-foreground">
            <Award className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">SkillSwap</span>
        </div>

        <div className="mt-12 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 duration-700 lg:mt-0">
          <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Trade what you know for what you need.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-primary-foreground/80">
            Peer-to-peer learning. Mentors earn points by teaching, and learners spend them to learn.
          </p>
        </div>
      </aside>

      {/* Form column */}
      <main className="flex flex-1 items-start justify-center px-5 py-10 sm:px-8 lg:items-center lg:py-14">
        <div className="w-full max-w-md motion-safe:animate-in motion-safe:fade-in duration-500">
          <h2 className="text-3xl font-bold">Get started</h2>
          <p className="mt-2 text-muted-foreground">Join the community and start learning today</p>

          <Tabs defaultValue="login" className="mt-8 w-full">
            <TabsList className="grid h-11 w-full grid-cols-2 rounded-md bg-secondary">
              <TabsTrigger value="login" className="h-9 text-sm">Login</TabsTrigger>
              <TabsTrigger value="signup" className="h-9 text-sm">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-6 space-y-4">
              <form onSubmit={(e) => handleAuth(e, "login")} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <Input
                      id="login-email"
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      className="h-11 pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <Input
                      id="login-password"
                      name="password"
                      type="password"
                      placeholder="••••••••"
                      className="h-11 pl-10"
                      required
                    />
                  </div>
                </div>

                <ModeChooser value={mode} onChange={setMode} />

                <Button type="submit" className="h-12 w-full text-base" disabled={isLoading}>
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>

                {(
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 w-full text-base"
                    disabled={isLoading}
                    onClick={tryDemo}
                  >
                    Try the demo mentor account
                  </Button>
                )}
              </form>
            </TabsContent>

            <TabsContent value="signup" className="mt-6 space-y-4">
              <form onSubmit={(e) => handleAuth(e, "signup")} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <Input
                      id="signup-name"
                      name="name"
                      type="text"
                      placeholder="John Doe"
                      className="h-11 pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <Input
                      id="signup-email"
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      className="h-11 pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <Input
                      id="signup-password"
                      name="password"
                      minLength={6}
                      type="password"
                      placeholder="••••••••"
                      className="h-11 pl-10"
                      required
                    />
                  </div>
                </div>

                <ModeChooser value={mode} onChange={setMode} />

                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">
                    Skills you know <span className="font-normal text-muted-foreground">(optional)</span>
                  </legend>
                  {catalogError ? (
                    <p className="text-sm text-destructive">Could not load the skill list.</p>
                  ) : catalog.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Loading skills...</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {catalog.map((skill) => (
                        <Chip key={skill} pressed={skills.includes(skill)} onClick={() => toggleSkill(skill)}>
                          {skill}
                        </Chip>
                      ))}
                    </div>
                  )}
                </fieldset>

                <Button type="submit" className="h-12 w-full text-base" disabled={isLoading}>
                  {isLoading ? "Creating account..." : "Create Account"}
                </Button>

                <p className="border-l-4 border-warning pl-3 text-sm text-muted-foreground">
                  Start with 1000 points to begin your learning journey!
                </p>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Auth;
