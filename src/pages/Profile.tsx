import { useQuery } from "@tanstack/react-query";
import { api, useMe } from "@/lib/api";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SkillBadge from "@/components/common/SkillBadge";
import RatingComponent from "@/components/common/RatingComponent";
import PostCard from "@/components/common/PostCard";
import SessionCard from "@/components/common/SessionCard";
import { Mail, Award, Calendar } from "lucide-react";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: me } = useMe();
  const { data: posts = [] } = useQuery({ queryKey: ["posts"], queryFn: () => api<any[]>("/posts") });
  const { data: userSessions = [] } = useQuery({ queryKey: ["sessions"], queryFn: () => api<any[]>("/sessions") });
  if (!me) return <Navbar />;
  const userPosts = posts.filter(p => p.mine);
  const user = {
    ...me,
    currentPoints: me.points,
    totalPointsEarned: me.earned,
    averageRating: me.rating ?? 0,
    verifiedSkills: me.verified.map((skill: string) => ({ skill, verified: true }))
  };

  const stats = [
    { label: "Current Points", value: String(user.currentPoints), tone: "text-warning" },
    { label: "Total Earned", value: String(user.totalPointsEarned), tone: "text-foreground" },
    { label: "Average Rating", value: user.averageRating.toFixed(1), tone: "text-foreground" },
    { label: "Completed Sessions", value: String(user.completedSessions), tone: "text-foreground" }
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      <div className="container mx-auto px-4 py-8 sm:py-12">
        {/* Profile Header */}
        <section className="mb-10 flex flex-col gap-6 border-b pb-8 sm:flex-row sm:items-end">
          <div
            aria-hidden="true"
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-primary text-3xl font-bold text-primary-foreground sm:h-24 sm:w-24"
          >
            {user.name.charAt(0)}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <h1 className="break-words text-3xl font-bold sm:text-4xl">{user.name}</h1>
            <p className="flex min-w-0 items-center gap-2 text-muted-foreground">
              <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="truncate">{user.email}</span>
            </p>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>Joined {new Date(user.joinedDate).toLocaleDateString()}</span>
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <RatingComponent rating={user.averageRating} size="md" />
              <span className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                {user.totalSessions} sessions
              </span>
            </div>
          </div>
        </section>

        {/* Stats */}
        <dl className="mb-10 grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-background p-4 sm:p-5">
              <dt className="text-sm text-muted-foreground">{stat.label}</dt>
              <dd className={`mt-2 text-4xl font-bold leading-none tabular-nums ${stat.tone}`}>{stat.value}</dd>
            </div>
          ))}
        </dl>

        {/* Verified Skills */}
        <section aria-labelledby="skills-heading" className="mb-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="skills-heading" className="flex items-center gap-2 text-2xl font-bold">
              <Award aria-hidden="true" className="h-5 w-5 text-success" />
              <span>Skills & Expertise</span>
            </h2>
            <Button variant="outline" size="sm" asChild>
              <Link to="/skills">
                <Award aria-hidden="true" className="mr-2 h-4 w-4" />
                Verify New Skills
              </Link>
            </Button>
          </div>
          {user.verifiedSkills.length === 0 ? (
            <p className="rounded-lg border border-dashed bg-card px-4 py-6 text-center text-muted-foreground">
              No verified skills yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {user.verifiedSkills.map((skill, index) => (
                <SkillBadge key={index} skill={skill.skill} verified={skill.verified} size="md" />
              ))}
            </div>
          )}
        </section>

        {/* Activity Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid h-auto w-full grid-cols-2 bg-muted p-1">
            <TabsTrigger value="posts" className="py-2">My Posts</TabsTrigger>
            <TabsTrigger value="sessions" className="py-2">My Sessions</TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="mt-6 space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-lg font-semibold">Learning Requests</h3>
              <p className="text-sm tabular-nums text-muted-foreground">{userPosts.length} posts</p>
            </div>

            {userPosts.length === 0 ? (
              <p className="rounded-lg border border-dashed bg-card px-4 py-10 text-center text-muted-foreground">
                You haven't posted any learning requests yet.
              </p>
            ) : (
              userPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  showActions={false}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="sessions" className="mt-6 space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-lg font-semibold">Learning Sessions</h3>
              <p className="text-sm tabular-nums text-muted-foreground">{userSessions.length} sessions</p>
            </div>

            {userSessions.length === 0 ? (
              <p className="rounded-lg border border-dashed bg-card px-4 py-10 text-center text-muted-foreground">
                No sessions yet.
              </p>
            ) : (
              userSessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  userRole={session.role}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
};

export default Profile;
