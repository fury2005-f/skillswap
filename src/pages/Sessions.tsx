import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getMode, useMe } from "@/lib/api";
import { useState, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/layout/Navbar";
import SessionCard from "@/components/common/SessionCard";
import { Clock, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const EmptyState = ({ icon, title, hint }: { icon: ReactNode; title: string; hint: string }) => (
  <div className="rounded-lg border border-dashed bg-card px-6 py-12 text-center">
    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
      {icon}
    </div>
    <p className="text-lg font-semibold">{title}</p>
    <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{hint}</p>
  </div>
);

const Sessions = () => {
  const [activeTab, setActiveTab] = useState("active");
  const { toast } = useToast();
  const navigate = useNavigate();
  const mode = getMode();
  const isMentor = mode === "mentor";

  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const { data: list = [] } = useQuery({ queryKey: ["sessions"], queryFn: () => api<any[]>("/sessions") });

  // Only sessions for the current view; pending is not a tab anymore
  const roleSessions = list.filter((s) => s.role === mode);
  const sessions = {
    active: roleSessions.filter((s) => s.status === "active"),
    completed: roleSessions.filter((s) => s.status === "completed"),
  };

  const handleMarkCompleted = async (sessionId: string) => {
    try {
      await api(`/sessions/${sessionId}/complete`, {});
      toast({ title: "Session Completed!", description: "Points have been transferred to your mentor." });
      queryClient.invalidateQueries();
    } catch (error) {
      toast({ title: "Could not complete", description: (error as Error).message, variant: "destructive" });
    }
  };

  const handleProvideFeedback = (sessionId: string) => {
    const session = list.find((s) => s.id === sessionId);
    if (session) navigate(`/feedback?${new URLSearchParams({ sessionId, mentorName: session.mentorName, skill: session.skill })}`);
  };

  const stats = {
    active: sessions.active.length,
    completed: sessions.completed.length,
    total: sessions.active.length + sessions.completed.length,
  };

  const summary = [
    { label: "Total Sessions", value: stats.total },
    { label: "Active", value: stats.active },
    { label: "Completed", value: stats.completed },
    { label: "Avg Rating", value: me?.rating ?? "–" }
  ];

  const title = isMentor ? "My Mentoring Sessions" : "My Learning Sessions";
  const subtitle = isMentor
    ? "Track the learners you are mentoring and the sessions you have finished"
    : "Track your active learning sessions and past experiences";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-prose text-muted-foreground">{subtitle}</p>
        </header>

        {/* Summary */}
        <dl className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
          {summary.map((item) => (
            <div key={item.label} className="bg-background p-4 sm:p-5">
              <dt className="text-sm text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 text-4xl font-bold leading-none tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>

        {/* Sessions Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-muted p-1">
            <TabsTrigger value="active" className="gap-2 py-2">
              <span>Active</span>
              <span className="rounded-full bg-background px-2 text-xs font-semibold tabular-nums">{stats.active}</span>
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2 py-2">
              <span>Completed</span>
              <span className="rounded-full bg-background px-2 text-xs font-semibold tabular-nums">{stats.completed}</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-6 space-y-4">
            {sessions.active.length === 0 ? (
              <EmptyState
                icon={<Clock className="h-6 w-6" aria-hidden="true" />}
                title={isMentor ? "No active mentoring sessions" : "No active learning sessions"}
                hint={isMentor ? "Accept a request from your mentor desk to start one" : "Ask for help to start a learning session"}
              />
            ) : (
              sessions.active.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  userRole={mode}
                  onMarkCompleted={isMentor ? undefined : handleMarkCompleted}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="completed" className="mt-6 space-y-4">
            {sessions.completed.length === 0 ? (
              <EmptyState
                icon={<CheckCircle className="h-6 w-6" aria-hidden="true" />}
                title="No completed sessions yet"
                hint={isMentor ? "Sessions you finish mentoring will appear here" : "Your completed learning sessions will appear here"}
              />
            ) : (
              sessions.completed.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  userRole={mode}
                  onProvideFeedback={!isMentor && !session.rated ? handleProvideFeedback : undefined}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Sessions;
