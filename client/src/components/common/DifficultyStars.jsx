import React from "react";
import { Star } from "lucide-react";

export const DifficultyStars = ({ difficulty = 1, max = 5, size = "sm", interactive = false, onChange }) => {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const currentSize = sizeClasses[size] || sizeClasses.sm;

  return (
    <div className="inline-flex items-center space-x-1">
      {Array.from({ length: max }).map((_, i) => {
        const ratingValue = i + 1;
        const isFilled = ratingValue <= Math.round(difficulty);

        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange && onChange(ratingValue)}
            className={`${interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"}`}
          >
            <Star
              className={`${currentSize} ${
                isFilled
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300 fill-slate-100"
              }`}
            />
          </button>
        );
      })}
      {!interactive && (
        <span className="text-xs font-semibold text-slate-600 ml-1.5">
          {difficulty}/5
        </span>
      )}
    </div>
  );
};
