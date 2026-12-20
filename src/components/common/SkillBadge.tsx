import { CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SkillBadgeProps {
  skill: string;
  verified?: boolean;
  level?: "beginner" | "intermediate" | "advanced" | "expert";
  size?: "sm" | "md" | "lg";
}

const levelStyles: Record<string, string> = {
  beginner: "bg-background text-foreground border-border",
  intermediate: "bg-secondary text-secondary-foreground border-border",
  advanced: "bg-primary text-primary-foreground border-primary",
  expert: "bg-accent text-accent-foreground border-accent"
};

const sizeStyles = {
  sm: "text-xs px-2.5 py-1",
  md: "text-sm px-3 py-1.5",
  lg: "text-base px-4 py-2"
};

const SkillBadge = ({ skill, verified = false, level = "beginner", size = "md" }: SkillBadgeProps) => {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        sizeStyles[size],
        levelStyles[level] ?? levelStyles.beginner
      )}
    >
      {verified && (
        <>
          <CheckCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-success" />
          <span className="sr-only">Verified skill:</span>
        </>
      )}
      <span>{skill}</span>
      {level !== "beginner" && (
        <span className="text-xs font-semibold uppercase opacity-75" title={level}>
          {level.charAt(0)}
        </span>
      )}
    </span>
  );
};

export default SkillBadge;
