import React from "react";
import { Inbox } from "lucide-react";
import { Button } from "./Button";

export const EmptyState = ({
  icon: Icon = Inbox,
  title = "No results found",
  description = "Try adjusting your filters or search keywords.",
  actionLabel,
  actionLink,
  onAction,
}) => {
  return (
    <div className="text-center py-12 px-6 bg-surface rounded-2xl border border-line shadow-card max-w-lg mx-auto">
      <div className="w-12 h-12 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center mx-auto mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-semibold text-ink mb-1.5">{title}</h3>
      <p className="text-sm text-ink-secondary mb-6 max-w-sm mx-auto leading-relaxed">
        {description}
      </p>
      {actionLabel && actionLink && (
        <Button to={actionLink} variant="primary" size="sm">
          {actionLabel}
        </Button>
      )}
      {actionLabel && onAction && !actionLink && (
        <Button onClick={onAction} variant="primary" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
