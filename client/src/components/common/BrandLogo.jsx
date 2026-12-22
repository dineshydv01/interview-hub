import React, { useId } from "react";

const ICON_SIZES = {
  sm: "w-8 h-8",
  md: "w-9 h-9",
  lg: "w-12 h-12",
};

const TEXT_SIZES = {
  sm: "text-base",
  md: "text-sm sm:text-base",
  lg: "text-xl",
};

export const BrandLogo = ({ size = "md", showText = true, className = "" }) => {
  const gradId = useId();
  const iconSize = ICON_SIZES[size] || ICON_SIZES.md;
  const textSize = TEXT_SIZES[size] || TEXT_SIZES.md;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} flex-shrink-0 drop-shadow-sm`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="0"
            y1="0"
            x2="40"
            y2="40"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#4338CA" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${gradId})`} />
        <path
          d="M12.5 9.5H27.5C29.433 9.5 31 11.067 31 13V23.5C31 25.433 29.433 27 27.5 27H17.2L11.2 31.2C10.55 31.65 9.65 31.18 9.65 30.38V27H12.5C10.567 27 9 25.433 9 23.5V13C9 11.067 10.567 9.5 12.5 9.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M15 18.4L18.4 21.8L25.5 14.7"
          stroke="#4338CA"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showText && (
        <span className={`${textSize} font-bold tracking-tight text-ink leading-tight`}>
          Interview <span className="text-brand-600">Experience Hub</span>
        </span>
      )}
    </span>
  );
};
