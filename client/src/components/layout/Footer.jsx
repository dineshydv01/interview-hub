import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Heart } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-slate-900">
                Interview<span className="text-brand-600">Hub</span>
              </span>
            </div>
            <p className="text-slate-500 text-sm max-w-sm">
              Empowering students and software developers with verified, real-world
              interview experiences, rounds, question banks, and actionable preparation insights.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/experiences" className="text-slate-600 hover:text-brand-600 transition">
                  Interview Experiences
                </Link>
              </li>
              <li>
                <Link to="/companies" className="text-slate-600 hover:text-brand-600 transition">
                  Companies Directory
                </Link>
              </li>
              <li>
                <Link to="/experiences/new" className="text-slate-600 hover:text-brand-600 transition">
                  Share Your Story
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Community
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="text-slate-600 hover:text-brand-600 transition">
                  Student Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-slate-600 hover:text-brand-600 transition">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-slate-600 hover:text-brand-600 transition">
                  My Submissions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Interview Hub. All rights reserved.</p>
          <p className="flex items-center mt-2 sm:mt-0">
            Built with <Heart className="w-3.5 h-3.5 text-rose-500 mx-1 fill-rose-500" /> for tech students & engineers
          </p>
        </div>
      </div>
    </footer>
  );
};
