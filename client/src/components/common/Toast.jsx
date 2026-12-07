import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export const Toast = ({ message, type = "success", onClose, duration = 4000 }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-semantic-success flex-shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-semantic-error flex-shrink-0" />,
    info: <Info className="w-5 h-5 text-semantic-info flex-shrink-0" />,
  };

  const borders = {
    success: "border-emerald-200",
    error: "border-rose-200",
    info: "border-blue-200",
  };

  return (
    <div className="fixed bottom-5 right-5 left-5 sm:left-auto z-50 sm:max-w-md animate-slideUp">
      <div
        role="status"
        aria-live="polite"
        className={`flex items-start space-x-3 p-4 rounded-xl bg-surface border shadow-elevated ${
          borders[type] || borders.info
        }`}
      >
        {icons[type] || icons.info}
        <div className="flex-1 text-sm font-medium text-ink">{message}</div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="text-ink-muted hover:text-ink transition p-0.5 rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
