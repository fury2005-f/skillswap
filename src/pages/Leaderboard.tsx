import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import RatingComponent from "@/components/common/RatingComponent";
import { Trophy, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const EmptyState = ({ title, hint }: { title: string; hint: string }) => (
  <div className="rounded-lg border border-dashed bg-card px-6 py-12 text-center">
    <p className="text-lg font-semibold">{title}</p>
    <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{hint}</p>
  </div>
);

const Leaderboard = () => {
  const [activeTab, setActiveTab] = useState("points");
  const [selectedSkill, setSelectedSkill] = useState("all");

  const skills = ["All", "React", "JavaScript", "Node.js", "Python", "HTML", "CSS", "DevOps", "AWS", "Docker", "Data Science", "ML", "Mobile", "React Native", "iOS", "UI/UX", "Design", "Figma", "Backend", "PostgreSQL", "Frontend", "Vue", "TypeScript", "Flutter"];

  const { data } = useQuery({ queryKey: ["leaderboard"], queryFn: () => api("/leaderboard") });
  const allMentors: any[] = data?.mentors ?? [];
  const topLearners: any[] = data?.learners ?? [];

  // Filter mentors based on selected skill
  const topMentors = selectedSkill === "all"
    ? allMentors
    : allMentors.filter(mentor =>
        mentor.skills.some(skill =>
          (skill as string).toLowerCase() === selectedSkill.toLowerCase()
        )
      ).sort((a, b) => b.points - a.points);

  // Podium: show only the places that actually exist (0-3 mentors), displayed 2nd | 1st | 3rd.
  const podium = [1, 0, 2]
    .filter((index) => topMentors[index] !== undefined)
    .map((index) => ({ mentor: topMentors[index], index }));

  const barStyles = [
    { height: "h-28", surface: "bg-accent text-accent-foreground", avatar: "h-20 w-20 text-3xl bg-accent text-accent-foreground" },
    { height: "h-20", surface: "bg-secondary text-secondary-foreground", avatar: "h-16 w-16 text-2xl bg-primary text-primary-foreground" },
    { height: "h-14", surface: "bg-muted text-foreground", avatar: "h-16 w-16 text-2xl bg-primary text-primary-foreground" }
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      <div className="container mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-10">
          <h1 className="text-3xl font-bold sm:text-4xl">Leaderboard</h1>
          <p className="mt-2 max-w-prose text-muted-foreground">
            Celebrating our top mentors and most dedicated learners
          </p>
        </header>

        {/* Podium for top 3 */}
        <section aria-label="Top three mentors" className="mb-12">
          {podium.length === 0 ? (
            <EmptyState
              title="No mentors ranked yet"
              hint={selectedSkill === "all" ? "Mentors will appear here once they start earning points." : "No mentors for this skill yet."}
            />
          ) : (
            <ol className="flex items-end justify-center gap-3 sm:gap-6">
              {podium.map(({ mentor, index }) => {
                const style = barStyles[index];
                return (
                  <li key={mentor.id} className="flex min-w-0 max-w-[11rem] flex-1 flex-col items-center text-center">
                    <div
                      aria-hidden="true"
                      className={cn("flex shrink-0 items-center justify-center rounded-full font-bold", style.avatar)}
                    >
                      {mentor.name.charAt(0)}
                    </div>
                    <p className="mt-3 w-full truncate font-semibold" title={mentor.name}>{mentor.name}</p>
                    <p className="text-2xl font-bold leading-tight tabular-nums text-warning">{mentor.points}</p>
                    <p className="text-xs text-muted-foreground">points</p>
                    <RatingComponent rating={mentor.rating ?? 0} size="sm" className="mt-1" />
                    <div
                      className={cn(
                        "mt-4 flex w-full items-start justify-center rounded-t-lg pt-3 text-4xl font-bold tabular-nums",
                        style.height,
                        style.surface
                      )}
                    >
                      {index + 1}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Skill Filter */}
        <div className="mb-6">
          <Select value={selectedSkill} onValueChange={setSelectedSkill}>
            <SelectTrigger className="w-full max-w-xs">
              <SelectValue placeholder="Filter by skill" />
            </SelectTrigger>
            <SelectContent>
              {skills.map((skill) => (
                <SelectItem key={skill.toLowerCase()} value={skill.toLowerCase()}>
                  {skill}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tabs for different leaderboards */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 grid h-auto w-full grid-cols-2 bg-muted p-1">
            <TabsTrigger value="points" className="py-2">Top Mentors</TabsTrigger>
            <TabsTrigger value="learners" className="py-2">Top Learners</TabsTrigger>
          </TabsList>

          <TabsContent value="points">
            <section aria-labelledby="mentors-heading" className="rounded-lg border bg-card">
              <h2 id="mentors-heading" className="flex items-center gap-2 border-b px-4 py-4 text-lg font-semibold sm:px-6">
                <Trophy aria-hidden="true" className="h-5 w-5 text-primary" />
                Top Mentors by Points
              </h2>
              {topMentors.length === 0 ? (
                <div className="p-4 sm:p-6">
                  <EmptyState
                    title={selectedSkill === "all" ? "No mentors ranked yet" : "No mentors for this skill yet"}
                    hint="Try another skill, or check back later."
                  />
                </div>
              ) : (
                <ol className="divide-y">
                  {topMentors.map((mentor, index) => (
                    <li key={mentor.id} className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-6">
                      {/* Rank */}
                      <span className="w-8 shrink-0 text-center text-xl font-bold tabular-nums text-muted-foreground sm:w-10">
                        {index + 1}
                      </span>

                      {/* Avatar */}
                      <Avatar className="h-11 w-11 shrink-0">
                        <AvatarFallback className="bg-primary font-semibold text-primary-foreground">
                          {mentor.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>

                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate font-semibold">{mentor.name}</h3>
                          <Badge variant="outline" className="text-xs">{mentor.badge}</Badge>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {mentor.skills.slice(0, 3).map((skill) => (
                            <span key={skill} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                              {skill}
                            </span>
                          ))}
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          <RatingComponent rating={mentor.rating} size="sm" />
                          <span>{mentor.sessionsCompleted} sessions</span>
                        </div>
                      </div>

                      {/* Points */}
                      <div className="shrink-0 text-right">
                        <p className="text-2xl font-bold leading-none tabular-nums text-warning">{mentor.points}</p>
                        <p className="mt-1 text-xs text-muted-foreground">points</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </TabsContent>

          <TabsContent value="learners">
            <section aria-labelledby="learners-heading" className="rounded-lg border bg-card">
              <h2 id="learners-heading" className="flex items-center gap-2 border-b px-4 py-4 text-lg font-semibold sm:px-6">
                <TrendingUp aria-hidden="true" className="h-5 w-5 text-success" />
                Most Dedicated Learners
              </h2>
              {topLearners.length === 0 ? (
                <div className="p-4 sm:p-6">
                  <EmptyState title="No learners ranked yet" hint="Learners will appear here once they start sessions." />
                </div>
              ) : (
                <ol className="divide-y">
                  {topLearners.map((learner, index) => (
                    <li key={learner.id} className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-6">
                      {/* Rank */}
                      <span className="w-8 shrink-0 text-center text-xl font-bold tabular-nums text-muted-foreground sm:w-10">
                        {index + 1}
                      </span>

                      {/* Avatar */}
                      <Avatar className="h-11 w-11 shrink-0">
                        <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
                          {learner.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>

                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold">{learner.name}</h3>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {learner.favoriteTopics.map((topic) => (
                            <span key={topic} className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                              {topic}
                            </span>
                          ))}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          <span>{learner.sessionsCompleted} sessions completed</span>
                          <span>{learner.skillsLearned} skills learned</span>
                        </div>
                      </div>

                      {/* Points Spent */}
                      <div className="shrink-0 text-right">
                        <p className="text-2xl font-bold leading-none tabular-nums text-warning">{learner.pointsSpent}</p>
                        <p className="mt-1 text-xs text-muted-foreground">points spent</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
};

export default Leaderboard;
