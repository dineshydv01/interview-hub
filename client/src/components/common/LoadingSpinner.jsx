import React from "react";
import { Loader2 } from "lucide-react";

export const LoadingSpinner = ({ text = "Loading...", fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin mb-3" />
        <p className="text-ink-secondary font-medium text-sm">{text}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center space-x-2.5 py-8 text-ink-secondary">
      <Loader2 className="w-5 h-5 text-brand-600 animate-spin" />
      <span className="text-sm font-medium">{text}</span>
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="bg-surface rounded-2xl border border-line p-6 shadow-card animate-pulse space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-slate-200/80 rounded-xl" />
          <div className="space-y-2">
            <div className="w-24 h-3.5 bg-slate-200/80 rounded" />
            <div className="w-36 h-4 bg-slate-200/80 rounded" />
          </div>
        </div>
        <div className="w-20 h-6 bg-slate-200/80 rounded-full" />
      </div>
      <div className="h-9 bg-slate-100 rounded-xl" />
      <div className="space-y-2">
        <div className="w-full h-3 bg-slate-100 rounded" />
        <div className="w-4/5 h-3 bg-slate-100 rounded" />
      </div>
      <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
        <div className="w-28 h-4 bg-slate-100 rounded" />
        <div className="w-16 h-7 bg-slate-200/80 rounded-lg" />
      </div>
    </div>
  );
};
