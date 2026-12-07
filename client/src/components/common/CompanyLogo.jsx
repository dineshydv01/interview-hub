import React, { useState } from "react";
import { Building2 } from "lucide-react";

const SIZE_CLASSES = {
  sm: "w-10 h-10 rounded-xl p-1.5",
  md: "w-12 h-12 rounded-xl p-2",
  lg: "w-16 h-16 sm:w-20 sm:h-20 rounded-2xl p-2.5",
};

const ICON_SIZES = {
  sm: "w-5 h-5",
  md: "w-6 h-6",
  lg: "w-8 h-8",
};

export const CompanyLogo = ({ src, name = "Company", size = "md", className = "" }) => {
  const [hasError, setHasError] = useState(false);

  const boxSize = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const iconSize = ICON_SIZES[size] || ICON_SIZES.md;

  if (!src || hasError) {
    return (
      <div
        className={`${boxSize} bg-slate-100 border border-line flex items-center justify-center text-ink-secondary flex-shrink-0 ${className}`}
        aria-label={name}
      >
        <Building2 className={iconSize} />
      </div>
    );
  }

  return (
    <div
      className={`${boxSize} bg-surface border border-line flex items-center justify-center flex-shrink-0 overflow-hidden ${className}`}
    >
      <img
        src={src}
        alt={name}
        onError={() => setHasError(true)}
        className="w-full h-full object-contain"
        loading="lazy"
      />
    </div>
  );
};
