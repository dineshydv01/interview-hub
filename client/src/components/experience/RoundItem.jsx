import React from "react";
import { Clock, HelpCircle, Layers } from "lucide-react";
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
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-slate-300 transition">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2 mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-brand-100 text-brand-700 font-bold flex items-center justify-center text-sm">
            {index + 1}
          </div>
          <div>
            <h4 className="text-base font-bold text-slate-900">{label}</h4>
            <div className="flex items-center space-x-3 text-xs text-slate-500 mt-0.5">
              {round.duration && (
                <span className="flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  {round.duration} mins
                </span>
              )}
            </div>
          </div>
        </div>

        {round.difficulty && (
          <div className="flex items-center space-x-1.5 self-start sm:self-auto bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
            <span className="text-xs font-medium text-slate-500">Difficulty:</span>
            <DifficultyStars difficulty={round.difficulty} size="sm" />
          </div>
        )}
      </div>

      {/* Description */}
      {round.description && (
        <div className="mb-4">
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {round.description}
          </p>
        </div>
      )}

      {/* Questions asked */}
      {round.questions && round.questions.length > 0 && (
        <div className="space-y-2 pt-2">
          <div className="flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
            <HelpCircle className="w-3.5 h-3.5 text-brand-500" />
            <span>Interview Questions Asked</span>
          </div>
          <div className="space-y-2">
            {round.questions.map((q, qIndex) => (
              <div
                key={qIndex}
                className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-sm font-mono text-slate-800 flex items-start space-x-2"
              >
                <span className="text-brand-600 font-bold select-none">•</span>
                <span className="flex-1 font-sans font-medium">{q}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
