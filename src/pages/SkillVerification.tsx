import { api, useMe } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/layout/Navbar";
import { Award, Clock, CheckCircle, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const EmptyState = ({ icon, title, hint }: { icon: ReactNode; title: string; hint: string }) => (
  <div className="rounded-lg border border-dashed bg-card px-6 py-12 text-center">
    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
      {icon}
    </div>
    <p className="text-lg font-semibold">{title}</p>
    <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{hint}</p>
  </div>
);

const Chip = ({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) => (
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

const SkillVerification = () => {
  const [selectedSkill, setSelectedSkill] = useState("");
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const { toast } = useToast();

  const queryClient = useQueryClient();
  const [questions, setQuestions] = useState<{ question: string; options: string[] }[]>([]);
  const [correct, setCorrect] = useState(0);

  const { data: me, isLoading: meLoading } = useMe();
  const claimed: string[] = me?.skills ?? [];
  const verified: string[] = me?.verified ?? [];

  const { data: catalog = [], isError: catalogError } = useQuery({
    queryKey: ["skills-catalog"],
    queryFn: () => api<string[]>("/skills/catalog"),
  });

  // Skill editing
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleDraft = (skill: string) =>
    setDraft((current) => (current.includes(skill) ? current.filter((s) => s !== skill) : [...current, skill]));

  const startEditing = () => {
    setDraft(claimed);
    setEditing(true);
  };

  const saveSkills = async () => {
    setSaving(true);
    try {
      await api("/skills/claim", { skills: draft });
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      setEditing(false);
      toast({ title: "Skills saved" });
    } catch (error) {
      toast({ title: "Could not save skills", description: (error as Error).message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const startQuiz = async (skill: string) => {
    try {
      setQuestions(await api(`/quiz/${encodeURIComponent(skill)}`));
    } catch (error) {
      toast({ title: "Could not start", description: (error as Error).message, variant: "destructive" });
      return;
    }
    setSelectedSkill(skill);
    setQuizStarted(true);
    setCurrentQuestion(0);
    setAnswers([]);
    setQuizCompleted(false);
    setTimeLeft(600);
  };

  const handleAnswer = (answerIndex: string) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  // Ref, not state: the timer and a click can both fire before a re-render
  const submittingRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);

  const completeQuiz = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const result = await api(`/quiz/${encodeURIComponent(selectedSkill)}`, {
        answers: questions.map((_, i) => (answers[i] === undefined ? null : Number(answers[i])))
      });
      setScore(result.score);
      setCorrect(result.correct);
      setQuizCompleted(true);
      queryClient.invalidateQueries();
    } catch (error) {
      toast({ title: "Could not submit", description: (error as Error).message, variant: "destructive" });
      if (timeLeft <= 0) setQuizStarted(false); // timer is stopped at 0, so leave instead of hanging
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!quizStarted || quizCompleted) return;
    if (timeLeft <= 0) { completeQuiz(); return; }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [quizStarted, quizCompleted, timeLeft]);

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) setCurrentQuestion(currentQuestion + 1);
    else completeQuiz();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />

        <div className="container mx-auto px-4 py-8 sm:py-12">
          <div className="mx-auto max-w-4xl">
            <header className="mb-10 max-w-xl">
              <h1 className="text-3xl font-bold sm:text-4xl">Skill tests</h1>
              <p className="mt-3 text-muted-foreground">
                Pick the skills you know, then pass a test on each one to earn a Mentor tag
              </p>
            </header>

            <section className="mb-10 rounded-lg border bg-card p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">Your skills</h2>
                {!editing && (
                  <Button variant="outline" size="sm" onClick={startEditing} disabled={meLoading}>
                    Edit skills
                  </Button>
                )}
              </div>

              {editing ? (
                <div className="space-y-4">
                  {catalogError ? (
                    <p className="text-sm text-destructive">Could not load the skill list.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Skills you know">
                      {catalog.map((skill) => (
                        <Chip key={skill} pressed={draft.includes(skill)} onClick={() => toggleDraft(skill)}>
                          {skill}
                        </Chip>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button variant="outline" onClick={() => setEditing(false)} disabled={saving}>
                      Cancel
                    </Button>
                    <Button onClick={saveSkills} disabled={saving}>
                      {saving ? "Saving..." : "Save skills"}
                    </Button>
                  </div>
                </div>
              ) : meLoading ? (
                <p className="text-sm text-muted-foreground">Loading your skills...</p>
              ) : claimed.length === 0 ? (
                <EmptyState
                  icon={<Award className="h-6 w-6" aria-hidden="true" />}
                  title="No skills yet"
                  hint="Add the skills you know, then take a test on each one."
                />
              ) : (
                <ul className="grid gap-4 md:grid-cols-2">
                  {claimed.map((skill) => {
                    const hasTag = verified.includes(skill);
                    return (
                      <li key={skill}>
                        <article className="flex h-full flex-col rounded-lg border bg-background p-5">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-xl font-bold">{skill}</h3>
                            {hasTag ? (
                              <Badge className="bg-success text-success-foreground">Mentor tag earned</Badge>
                            ) : (
                              <Badge variant="outline">No Mentor tag</Badge>
                            )}
                          </div>
                          <Button className="mt-5 w-full" variant={hasTag ? "outline" : "default"} onClick={() => startQuiz(skill)}>
                            {hasTag ? "Retake test" : "Take test"}
                          </Button>
                        </article>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="rounded-lg bg-secondary p-6 text-secondary-foreground">
              <h2 className="mb-3 text-lg font-semibold">Test Guidelines</h2>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                <li>Each test is timed (10 minutes) and must be completed in one session</li>
                <li>You need a minimum score of 70% to pass</li>
                <li>Passing earns the Mentor tag for that skill only</li>
                <li>You can only teach skills where you hold the Mentor tag</li>
                <li>After a failed test, wait 10 minutes before you retake it</li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (quizCompleted) {
    const passed = score >= 70;
    return (
      <div className="min-h-screen bg-background">
        <Navbar />

        <div className="container mx-auto px-4 py-8 sm:py-12">
          <div className="mx-auto max-w-xl rounded-lg border bg-card p-6 text-center sm:p-10">
            {passed ? (
              <div className="space-y-6">
                <CheckCircle aria-hidden="true" className="mx-auto h-12 w-12 text-success" />
                <h1 className="text-3xl font-bold">Mentor tag earned</h1>
                <p className="text-muted-foreground">
                  You passed the {selectedSkill} test and can now mentor in {selectedSkill}.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <X aria-hidden="true" className="mx-auto h-12 w-12 text-destructive" />
                <h1 className="text-3xl font-bold">Verification Failed</h1>
                <p className="text-muted-foreground">
                  You scored {score}%. You need at least 70% to earn the Mentor tag.
                </p>
                <p className="text-sm text-muted-foreground">
                  You can retake this test after a 10 minute wait.
                </p>
              </div>
            )}

            <div className="mt-8 grid grid-cols-2 divide-x border-y py-6">
              <div>
                <p className={cn("text-5xl font-bold leading-none tabular-nums", passed ? "text-success" : "text-destructive")}>
                  {score}%
                </p>
                <p className="mt-2 text-sm text-muted-foreground">Final Score</p>
              </div>
              <div>
                <p className="text-5xl font-bold leading-none tabular-nums">{correct}</p>
                <p className="mt-2 text-sm text-muted-foreground">Correct Answers</p>
              </div>
            </div>

            {passed && (
              <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-success px-4 py-2 font-semibold text-success-foreground">
                <Award aria-hidden="true" className="h-4 w-4" />
                {selectedSkill} · Mentor tag earned
              </span>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setQuizStarted(false);
                  setQuizCompleted(false);
                }}
              >
                Back to Skill tests
              </Button>
              <Button className="flex-1" asChild>
                <Link to="/profile">View Profile</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const total = questions.length;
  const percent = total ? Math.round(((currentQuestion + 1) / total) * 100) : 0;
  const current = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-3xl">
          {/* Quiz Header */}
          <header className="mb-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">
                  Question {currentQuestion + 1} of {total}
                </p>
                <h1 className="truncate text-2xl font-bold sm:text-3xl">{selectedSkill} Verification</h1>
              </div>
              <p
                className={cn(
                  "flex items-center gap-2 text-2xl font-bold tabular-nums",
                  timeLeft < 60 ? "text-destructive" : "text-foreground"
                )}
              >
                <Clock aria-hidden="true" className="h-5 w-5" />
                <span>{formatTime(timeLeft)}</span>
                <span className="sr-only">remaining</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Progress value={percent} className="flex-1" />
              <span className="text-sm font-semibold tabular-nums">{percent}%</span>
            </div>
          </header>

          {total === 0 || !current ? (
            <>
            <EmptyState
              icon={<Award className="h-6 w-6" aria-hidden="true" />}
              title="No questions available"
              hint="This verification has no questions yet. Go back and try again later."
            />
            <Button variant="outline" className="mt-4" onClick={() => setQuizStarted(false)}>
              Back to Skill tests
            </Button>
            </>
          ) : (
            <section className="rounded-lg border bg-card p-6 sm:p-8">
              <h2 className="text-xl font-semibold leading-snug sm:text-2xl">{current.question}</h2>

              <RadioGroup
                className="mt-6 space-y-3"
                value={answers[currentQuestion] || ""}
                onValueChange={handleAnswer}
              >
                {current.options.map((option, index) => {
                  const id = `option-${index}`;
                  const checked = answers[currentQuestion] === index.toString();
                  return (
                    <Label
                      key={index}
                      htmlFor={id}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg border bg-background p-4 text-base font-normal transition-colors hover:bg-muted/60",
                        checked && "border-primary bg-secondary"
                      )}
                    >
                      <RadioGroupItem value={index.toString()} id={id} />
                      <span className="flex-1">{option}</span>
                    </Label>
                  );
                })}
              </RadioGroup>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <Button
                  variant="outline"
                  className="w-full sm:w-auto"
                  disabled={currentQuestion === 0}
                  onClick={() => setCurrentQuestion(currentQuestion - 1)}
                >
                  Previous
                </Button>
                <Button
                  className="w-full sm:w-auto"
                  onClick={nextQuestion}
                  disabled={!answers[currentQuestion] || submitting}
                >
                  {currentQuestion === total - 1 ? (submitting ? "Submitting..." : "Complete Quiz") : "Next Question"}
                </Button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default SkillVerification;
