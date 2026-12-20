import { api } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/layout/Navbar";
import RatingComponent from "@/components/common/RatingComponent";
import { ThumbsUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNavigate, useSearchParams } from "react-router-dom";

const Feedback = () => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  // Get session info from URL params (in real app, this would come from API)
  const sessionId = searchParams.get("sessionId");
  const mentorName = searchParams.get("mentorName") || "your mentor";
  const skill = searchParams.get("skill") || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      toast({
        title: "Rating required",
        description: "Please provide a rating for your mentor.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      await api(`/sessions/${sessionId}/feedback`, { rating, comment });
      toast({ title: "Feedback submitted!", description: "Thank you for your feedback." });
      queryClient.invalidateQueries();
      navigate("/profile");
    } catch (error) {
      setIsLoading(false);
      toast({ title: "Could not submit", description: (error as Error).message, variant: "destructive" });
    }
  };

  const ratingLabels = {
    1: "Poor - Not helpful",
    2: "Fair - Somewhat helpful",
    3: "Good - Helpful",
    4: "Very Good - Very helpful",
    5: "Excellent - Extremely helpful"
  };

  const quickOptions = [
    "Clear explanations",
    "Patient teaching",
    "Practical examples",
    "Good communication",
    "Problem-solving help",
    "Encouragement"
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-3xl font-bold sm:text-4xl">Session Feedback</h1>
            <p className="mt-2 text-muted-foreground">
              Help us improve by sharing your learning experience
            </p>
          </header>

          {/* Session Info */}
          <section aria-label="Session details" className="mb-6 flex items-center gap-4 rounded-lg border bg-card p-5">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground"
            >
              {mentorName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-success">Session completed</p>
              <h2 className="truncate text-lg font-semibold">{mentorName}</h2>
              {skill && <p className="text-muted-foreground">{skill}</p>}
            </div>
          </section>

          {/* Feedback Form */}
          <form onSubmit={handleSubmit} className="space-y-8 rounded-lg border bg-card p-5 sm:p-8">
            {/* Rating */}
            <fieldset className="space-y-3">
              <legend className="mb-3 text-base font-semibold">
                How would you rate this mentoring session? *
              </legend>

              <div className="flex flex-col items-center gap-2 rounded-lg bg-muted/60 p-5">
                <RatingComponent
                  rating={rating}
                  size="lg"
                  interactive={true}
                  onChange={setRating}
                />
                <p className="min-h-6 text-center text-sm text-muted-foreground" aria-live="polite">
                  {rating > 0 ? ratingLabels[rating as keyof typeof ratingLabels] : "Tap a star to rate"}
                </p>
              </div>
            </fieldset>

            {/* Comment */}
            <div className="space-y-2">
              <Label htmlFor="comment" className="text-base font-semibold">
                Additional Comments (Optional)
              </Label>
              <Textarea
                id="comment"
                placeholder="Share more details about your experience. What did you learn? How could the session be improved? What did your mentor do well?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={5}
                maxLength={1000}
                className="resize-none"
              />
              <p className="text-right text-sm tabular-nums text-muted-foreground">
                {comment.length}/1000 characters
              </p>
            </div>

            {/* Quick feedback options */}
            <div className="space-y-3">
              <p className="text-base font-semibold">What made this session great?</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
                {quickOptions.map((item) => (
                  <Button
                    key={item}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-auto justify-start whitespace-normal py-2.5 text-left"
                    onClick={() => {
                      const newComment = comment ? `${comment}\n• ${item}` : `• ${item}`;
                      setComment(newComment);
                    }}
                  >
                    <ThumbsUp className="mr-2 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {item}
                  </Button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => navigate("/profile")}
              >
                Skip Feedback
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={isLoading || rating === 0}
              >
                {isLoading ? "Submitting..." : "Submit Feedback"}
              </Button>
            </div>
          </form>

          {/* Privacy Note */}
          <p className="mt-6 px-2 text-center text-sm text-muted-foreground">
            Your feedback helps mentors improve and helps other learners make informed decisions.
            Comments are shared with mentors to help them grow.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Feedback;
