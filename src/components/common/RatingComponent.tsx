import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingComponentProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onChange?: (rating: number) => void;
  className?: string;
}

const starSize = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-6 w-6"
};

const RatingComponent = ({
  rating,
  maxRating = 5,
  size = "md",
  interactive = false,
  onChange,
  className
}: RatingComponentProps) => {
  const stars = Array.from({ length: maxRating }, (_, index) => index + 1);

  if (interactive) {
    return (
      <div role="group" aria-label={`Rating: ${rating} of ${maxRating}`} className={cn("flex flex-col items-center gap-1", className)}>
        <div className="flex items-center gap-1">
          {stars.map((value) => {
            const filled = value <= rating;
            return (
              <button
                key={value}
                type="button"
                aria-label={`Rate ${value} of ${maxRating}`}
                aria-pressed={value === rating}
                onClick={() => onChange?.(value)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-md transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Star
                  aria-hidden="true"
                  className={cn(starSize[size], filled ? "fill-warning text-warning" : "fill-transparent text-border")}
                />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${rating.toFixed(1)} out of ${maxRating} stars`}
      className={cn("inline-flex items-center gap-1", className)}
    >
      {stars.map((value) => (
        <Star
          key={value}
          aria-hidden="true"
          className={cn(starSize[size], value <= rating ? "fill-warning text-warning" : "fill-transparent text-border")}
        />
      ))}
      <span className="ml-1.5 text-sm tabular-nums text-muted-foreground">
        <span className="font-semibold text-foreground">{rating.toFixed(1)}</span> / {maxRating}
      </span>
    </div>
  );
};

export default RatingComponent;
