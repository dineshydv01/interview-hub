import React from "react";

const fieldBaseClass =
  "w-full bg-surface border border-line rounded-xl text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 disabled:bg-slate-50 disabled:text-ink-secondary";

export const FormField = ({ label, htmlFor, hint, error, required, children, className = "" }) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-[13px] font-medium text-ink"
        >
          {label}
          {required && <span className="text-rose-600 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-ink-secondary">{hint}</p>}
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
};

export const Input = ({ icon: Icon, rightElement, className = "", ...props }) => {
  if (Icon || rightElement) {
    return (
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          className={`${fieldBaseClass} ${Icon ? "pl-10" : "pl-3.5"} ${
            rightElement ? "pr-11" : "pr-3.5"
          } py-2.5 min-h-[42px] ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
    );
  }

  return (
    <input
      className={`${fieldBaseClass} px-3.5 py-2.5 min-h-[42px] ${className}`}
      {...props}
    />
  );
};

export const Select = ({ className = "", children, ...props }) => {
  return (
    <select
      className={`${fieldBaseClass} px-3.5 py-2.5 min-h-[42px] cursor-pointer ${className}`}
      {...props}
    >
      {children}
    </select>
  );
};

export const Textarea = ({ className = "", ...props }) => {
  return (
    <textarea
      className={`${fieldBaseClass} px-3.5 py-2.5 leading-relaxed ${className}`}
      {...props}
    />
  );
};
