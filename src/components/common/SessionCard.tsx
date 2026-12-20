import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Clock, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SessionCardProps {
  session: {
    id: string;
    mentorName: string;
    learnerName: string;
    skill: string;
    status: "pending" | "active" | "completed";
    createdAt: string;
    pointsOffered: number;
  };
  userRole: "mentor" | "learner";
  onMarkCompleted?: (sessionId: string) => void;
  onProvideFeedback?: (sessionId: string) => void;
}

const statusStyles = {
  pending: { label: "Pending", text: "text-warning", dot: "bg-warning" },
  active: { label: "Active", text: "text-primary", dot: "bg-primary" },
  completed: { label: "Completed", text: "text-success", dot: "bg-success" }
};

const unknownStatus = { label: "Unknown", text: "text-muted-foreground", dot: "bg-muted-foreground" };

const SessionCard = ({ session, userRole, onMarkCompleted, onProvideFeedback }: SessionCardProps) => {
  const status = statusStyles[session.status] ?? unknownStatus;
  const otherPersonName = userRole === "mentor" ? session.learnerName : session.mentorName;
  const otherPersonRole = userRole === "mentor" ? "Learner" : "Mentor";

  const showComplete = session.status === "active" && userRole === "learner";
  const showFeedback = session.status === "completed" && userRole === "learner" && !!onProvideFeedback;
  const showPending = session.status === "pending";

  return (
    <article className="rounded-lg border bg-card p-5 text-card-foreground">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className={cn("flex items-center gap-2 text-xs font-semibold uppercase tracking-wider", status.text)}>
            <span className={cn("h-2 w-2 rounded-full", status.dot)} aria-hidden="true" />
            {status.label}
          </p>
          <h3 className="mt-1 truncate text-xl font-bold">{session.skill}</h3>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-3xl font-bold leading-none tabular-nums text-warning">{session.pointsOffered}</p>
          <p className="mt-1 text-xs text-muted-foreground">points</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="h-9 w-9 shrink-0">
            <AvatarFallback className="bg-secondary text-secondary-foreground">
              {otherPersonName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium">{otherPersonName}</p>
            <p className="text-sm text-muted-foreground">{otherPersonRole}</p>
          </div>
        </div>
        <p className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground">
          <Clock aria-hidden="true" className="h-3.5 w-3.5" />
          <time dateTime={session.createdAt}>{new Date(session.createdAt).toLocaleDateString()}</time>
        </p>
      </div>

      {showComplete && (
        <Button className="mt-4 w-full" onClick={() => onMarkCompleted?.(session.id)}>
          <CheckCircle className="mr-2 h-4 w-4" aria-hidden="true" />
          Mark as Completed
        </Button>
      )}

      {showFeedback && (
        <Button variant="outline" className="mt-4 w-full" onClick={() => onProvideFeedback?.(session.id)}>
          Provide Feedback
        </Button>
      )}

      {showPending && (
        <p className="mt-4 rounded-md bg-muted px-3 py-2 text-center text-sm text-muted-foreground">
          {userRole === "mentor" ? "Waiting for learner to confirm" : "Session starting soon"}
        </p>
      )}
    </article>
  );
};

export default SessionCard;
