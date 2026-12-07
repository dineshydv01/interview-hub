import React from "react";
import { ArrowLeft, HelpCircle } from "lucide-react";
import { Button } from "../components/common/Button";

export const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md w-full bg-surface rounded-2xl border border-line p-8 shadow-card space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
          <HelpCircle className="w-7 h-7" />
        </div>
        <h1 className="text-4xl font-bold text-ink tracking-tight">404</h1>
        <h2 className="text-lg font-semibold text-ink">Page not found</h2>
        <p className="text-sm text-ink-secondary max-w-sm mx-auto leading-relaxed">
          The page you are looking for might have been moved or doesn't exist.
        </p>
        <div className="pt-2">
          <Button to="/" variant="primary" size="md">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
