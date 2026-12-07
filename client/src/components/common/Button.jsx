import React from "react";
import { Link } from "react-router-dom";

const VARIANTS = {
  primary:
    "bg-brand-600 hover:bg-brand-700 text-white shadow-sm focus-visible:ring-brand-500",
  gradient:
    "bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-700 hover:to-accent-700 text-white shadow-sm focus-visible:ring-brand-500",
  secondary:
    "bg-white hover:bg-slate-50 text-ink border border-line shadow-sm focus-visible:ring-slate-400",
  soft:
    "bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200/80 focus-visible:ring-brand-500",
  dark:
    "bg-ink hover:bg-slate-800 text-white shadow-sm focus-visible:ring-slate-700",
  danger:
    "bg-rose-600 hover:bg-rose-700 text-white shadow-sm focus-visible:ring-rose-500",
  "danger-soft":
    "bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 focus-visible:ring-rose-500",
  "success-soft":
    "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 focus-visible:ring-emerald-500",
  ghost:
    "bg-transparent hover:bg-slate-100 text-ink-secondary hover:text-ink focus-visible:ring-slate-400",
};

const SIZES = {
  sm: "px-3 py-1.5 text-[13px] min-h-[34px] rounded-lg",
  md: "px-4 py-2 text-sm min-h-[40px] rounded-xl",
  lg: "px-6 py-3 text-[15px] min-h-[46px] rounded-xl",
};

export const Button = ({
  children,
  variant = "primary",
  size = "md",
  to,
  type = "button",
  className = "",
  disabled = false,
  ...props
}) => {
  const baseClasses =
    "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]";

  const classes = `${baseClasses} ${VARIANTS[variant] || VARIANTS.primary} ${
    SIZES[size] || SIZES.md
  } ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled} className={classes} {...props}>
      {children}
    </button>
  );
};
