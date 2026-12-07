import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Heart } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-surface border-t border-line mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="sm:col-span-2 space-y-3.5">
            <Link to="/" className="inline-flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-accent-600 flex items-center justify-center text-white shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold tracking-tight text-ink">
                Interview<span className="text-brand-600">Hub</span>
              </span>
            </Link>
            <p className="text-ink-secondary text-sm max-w-sm leading-relaxed">
              Helping students and software engineers prepare smarter with verified,
              round-by-round interview debriefs, questions, and practical insights.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3.5">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/experiences"
                  className="text-ink-secondary hover:text-brand-600 transition-colors"
                >
                  Interview Experiences
                </Link>
              </li>
              <li>
                <Link
                  to="/companies"
                  className="text-ink-secondary hover:text-brand-600 transition-colors"
                >
                  Companies Directory
                </Link>
              </li>
              <li>
                <Link
                  to="/experiences/new"
                  className="text-ink-secondary hover:text-brand-600 transition-colors"
                >
                  Share Your Story
                </Link>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-3.5">
              Account
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/login"
                  className="text-ink-secondary hover:text-brand-600 transition-colors"
                >
                  Student Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-ink-secondary hover:text-brand-600 transition-colors"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="text-ink-secondary hover:text-brand-600 transition-colors"
                >
                  My Submissions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[13px] text-ink-secondary">
          <p>© {new Date().getFullYear()} Interview Hub. All rights reserved.</p>
          <p className="flex items-center">
            Built with <Heart className="w-3.5 h-3.5 text-semantic-error mx-1.5 fill-semantic-error" /> for students & engineers
          </p>
        </div>
      </div>
    </footer>
  );
};
