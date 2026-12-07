import React from "react";
import { Star } from "lucide-react";

export const DifficultyStars = ({
  difficulty = 1,
  max = 5,
  size = "sm",
  interactive = false,
  onChange,
}) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const currentSize = sizeClasses[size] || sizeClasses.sm;

  return (
    <div
      className="inline-flex items-center space-x-1"
      aria-label={`Difficulty ${difficulty} out of ${max}`}
    >
      {Array.from({ length: max }).map((_, i) => {
        const ratingValue = i + 1;
        const isFilled = ratingValue <= Math.round(difficulty);
        const starClass = `${currentSize} ${
          isFilled ? "fill-amber-400 text-amber-400" : "text-slate-300 fill-slate-100"
        }`;

        if (!interactive) {
          return <Star key={i} className={starClass} aria-hidden="true" />;
        }

        return (
          <button
            key={i}
            type="button"
            aria-label={`Rate ${ratingValue} out of ${max} stars`}
            onClick={() => onChange && onChange(ratingValue)}
            className="p-0.5 rounded cursor-pointer hover:scale-110 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <Star className={starClass} />
          </button>
        );
      })}
      {!interactive && (
        <span className="text-xs font-semibold text-ink-secondary ml-1.5 tabular-nums">
          {difficulty}/5
        </span>
      )}
    </div>
  );
};
