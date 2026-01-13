import { Gem } from "lucide-react";
import { cn } from "@/lib/utils";

interface HiddenScoreProps {
  score: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function HiddenScore({ score, size = "md", showLabel = false, className }: HiddenScoreProps) {
  const normalizedScore = Math.max(1, Math.min(5, Math.round(score)));
  
  const sizeClasses = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  const labels = ["Very Popular", "Popular", "Moderate", "Hidden", "Secret"];

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Gem
            key={i}
            className={cn(
              sizeClasses[size],
              i <= normalizedScore
                ? "text-secondary fill-secondary"
                : "text-muted-foreground/30"
            )}
          />
        ))}
      </div>
      {showLabel && (
        <span className="text-sm text-muted-foreground ml-1">
          {labels[normalizedScore - 1]}
        </span>
      )}
    </div>
  );
}
