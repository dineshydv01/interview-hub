import React from "react";
import { Clock, HelpCircle } from "lucide-react";
import { DifficultyStars } from "../common/DifficultyStars";

export const RoundItem = ({ round, index }) => {
  const roundTypeLabels = {
    "online-test": "Online Assessment (OA)",
    technical: "Technical Interview",
    hr: "HR / Behavioral",
    "group-discussion": "Group Discussion",
    "system-design": "System Design",
    managerial: "Managerial / Fit",
  };

  const label = roundTypeLabels[round.type] || round.type;

  return (
    <div className="relative pl-0 sm:pl-10">
      {/* Subtle timeline connector on sm+ screens */}
      <div
        className="hidden sm:flex absolute left-0 top-6 w-7 h-7 rounded-full bg-brand-50 border border-brand-200 text-brand-700 font-semibold text-xs items-center justify-center z-10"
        aria-hidden="true"
      >
        {index + 1}
      </div>

      <div className="bg-surface rounded-2xl border border-line p-4 sm:p-6 shadow-card hover:border-slate-300 transition min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3 mb-4">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="sm:hidden w-8 h-8 rounded-lg bg-brand-50 border border-brand-200 text-brand-700 font-semibold flex items-center justify-center text-sm flex-shrink-0">
              {index + 1}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-[17px] sm:text-[18px] font-semibold text-ink leading-snug break-words">{label}</h4>
              {round.duration && (
                <div className="flex items-center text-[13px] text-ink-secondary mt-0.5">
                  <Clock className="w-3.5 h-3.5 mr-1.5 text-ink-muted" />
                  <span>{round.duration} minutes</span>
                </div>
              )}
            </div>
          </div>

          {round.difficulty && (
            <div className="flex items-center space-x-2 self-start sm:self-auto bg-slate-50 px-3 py-1.5 rounded-xl border border-line">
              <span className="text-xs font-medium text-ink-secondary">Difficulty</span>
              <DifficultyStars difficulty={round.difficulty} size="sm" />
            </div>
          )}
        </div>

        {/* Round Overview */}
        {round.description && (
          <p className="text-[15px] text-ink leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere] mb-5">
            {round.description}
          </p>
        )}

        {/* Questions Asked */}
        {round.questions && round.questions.length > 0 && (
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center space-x-1.5 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              <HelpCircle className="w-3.5 h-3.5 text-brand-600" />
              <span>Questions Asked ({round.questions.length})</span>
            </div>
            <ul className="space-y-2">
              {round.questions.map((q, qIndex) => (
                <li
                  key={qIndex}
                  className="p-3 sm:p-3.5 bg-slate-50 rounded-xl border border-line text-sm text-ink flex items-start space-x-2.5 leading-relaxed min-w-0"
                >
                  <span className="text-brand-600 font-bold select-none mt-0.5 flex-shrink-0">•</span>
                  <span className="flex-1 min-w-0 break-words [overflow-wrap:anywhere]">{q}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
