import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

interface PostCardProps {
  post: {
    id: string;
    description: string;
    tags: string[];
    pointsOffered: number;
    posterName: string;
    createdAt: string;
    status?: "open" | "accepted" | "completed";
    mine?: boolean;
    eligible?: boolean;
    missing?: string[];
  };
  onAccept?: (postId: string) => void;
  onDecline?: (postId: string) => void;
  showActions?: boolean;
}

const getStatusClass = (status?: string) => {
  switch (status) {
    case "accepted":
      return "bg-accent text-accent-foreground";
    case "completed":
      return "bg-success text-success-foreground";
    default:
      return "bg-secondary text-secondary-foreground";
  }
};

const getStatusText = (status?: string) => {
  switch (status) {
    case "accepted":
      return "In Progress";
    case "completed":
      return "Completed";
    default:
      return "Open";
  }
};

const PostCard = ({ post, onAccept, onDecline, showActions = true }: PostCardProps) => {
  const initial = post.posterName.charAt(0).toUpperCase();
  const locked = post.eligible === false;
  const missing = post.missing ?? [];

  return (
    <article className="flex flex-col gap-4 py-6 sm:flex-row sm:gap-8">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <header className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
          >
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-foreground">{post.posterName}</p>
            <p className="text-sm text-muted-foreground">
              <time dateTime={post.createdAt}>{new Date(post.createdAt).toLocaleDateString()}</time>
            </p>
          </div>
          <Badge className={`shrink-0 ${getStatusClass(post.status)}`}>{getStatusText(post.status)}</Badge>
        </header>

        <p className="leading-relaxed text-foreground">{post.description}</p>

        <ul aria-label="Skills" className="flex flex-wrap gap-2">
          {post.tags.map((tag, index) => (
            <li key={`${tag}-${index}`}>
              <Badge variant="outline" className="font-normal">
                {tag}
              </Badge>
            </li>
          ))}
        </ul>

        {showActions && post.status === "open" && locked && (
          <p className="flex flex-wrap items-center gap-2 pt-2 text-sm text-muted-foreground">
            <Lock aria-hidden="true" className="h-4 w-4" />
            <span>
              Verify {missing.length > 0 ? missing.join(", ") : "this skill"} to mentor.{" "}
              <Link to="/skills" className="font-medium text-primary underline-offset-4 hover:underline">
                Take the skill test
              </Link>
            </span>
          </p>
        )}

        {showActions && post.status === "open" && !locked && (
          <div className="flex flex-col gap-2 pt-2 sm:flex-row">
            <Button variant="outline" size="sm" onClick={() => onDecline?.(post.id)}>
              Decline
            </Button>
            <Button variant="default" size="sm" onClick={() => onAccept?.(post.id)}>
              Accept & Mentor
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2 sm:w-24 sm:shrink-0 sm:flex-col sm:items-end sm:gap-0 sm:text-right">
        <span className="font-['Bricolage_Grotesque',system-ui,sans-serif] text-3xl font-extrabold leading-none text-warning">
          {post.pointsOffered}
        </span>
        <span className="text-sm font-medium text-muted-foreground">pts</span>
      </div>
    </article>
  );
};

export default PostCard;
