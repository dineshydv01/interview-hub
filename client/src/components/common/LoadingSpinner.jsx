import React from "react";
import { Loader2 } from "lucide-react";

export const LoadingSpinner = ({ text = "Loading...", fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8">
        <Loader2 className="w-10 h-10 text-brand-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium text-sm">{text}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center space-x-2 py-6 text-slate-500">
      <Loader2 className="w-5 h-5 text-brand-600 animate-spin" />
      <span className="text-sm font-medium">{text}</span>
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-slate-200 rounded-lg" />
          <div className="space-y-2">
            <div className="w-32 h-4 bg-slate-200 rounded" />
            <div className="w-20 h-3 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="w-20 h-6 bg-slate-200 rounded-full" />
      </div>
      <div className="w-3/4 h-5 bg-slate-200 rounded" />
      <div className="space-y-2">
        <div className="w-full h-3 bg-slate-100 rounded" />
        <div className="w-5/6 h-3 bg-slate-100 rounded" />
      </div>
      <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
        <div className="w-24 h-4 bg-slate-100 rounded" />
        <div className="w-16 h-8 bg-slate-200 rounded-lg" />
      </div>
    </div>
  );
};
