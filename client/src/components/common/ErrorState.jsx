import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "./Button";

export const ErrorState = ({
  title = "Something went wrong",
  message = "We couldn't load this data. Please check your connection and try again.",
  onRetry,
}) => {
  return (
    <div className="text-center py-12 px-6 bg-surface rounded-2xl border border-rose-200/80 shadow-card max-w-lg mx-auto">
      <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center mx-auto mb-4">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-semibold text-ink mb-1.5">{title}</h3>
      <p className="text-sm text-ink-secondary mb-6 max-w-sm mx-auto leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </Button>
      )}
    </div>
  );
};
