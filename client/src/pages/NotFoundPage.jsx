import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, HelpCircle } from "lucide-react";

export const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">404</h1>
        <h2 className="text-xl font-bold text-slate-800">Page not found</h2>
        <p className="text-sm text-slate-500 max-w-sm mx-auto">
          The page you are looking for might have been moved or doesn't exist.
        </p>
        <div className="pt-4">
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 bg-brand-600 text-white font-semibold text-sm rounded-xl shadow-sm hover:bg-brand-700 transition"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};
