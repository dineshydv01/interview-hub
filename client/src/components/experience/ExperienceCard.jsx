import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ThumbsUp, Building2, Calendar, User, ArrowRight, Layers } from "lucide-react";
import { ResultBadge, OfferTypeBadge } from "../common/Badge";
import { DifficultyStars } from "../common/DifficultyStars";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/client";

export const ExperienceCard = ({ experience, onUpvoteChange }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [upvoted, setUpvoted] = useState(experience.hasUpvoted || false);
  const [upvoteCount, setUpvoteCount] = useState(experience.upvoteCount || 0);
  const [isLiking, setIsLiking] = useState(false);

  const handleUpvote = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (isLiking) return;
    setIsLiking(true);

    // Optimistic UI update
    const prevUpvoted = upvoted;
    const prevCount = upvoteCount;
    setUpvoted(!prevUpvoted);
    setUpvoteCount(prevUpvoted ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res = await api.post(`/experiences/${experience._id}/upvote`);
      setUpvoted(res.data.hasUpvoted);
      setUpvoteCount(res.data.upvoteCount);
      if (onUpvoteChange) {
        onUpvoteChange(experience._id, res.data.hasUpvoted, res.data.upvoteCount);
      }
    } catch {
      // Revert if error
      setUpvoted(prevUpvoted);
      setUpvoteCount(prevCount);
    } finally {
      setIsLiking(false);
    }
  };

  const roundsCount = experience.rounds?.length || 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-lg transition-all duration-200 p-6 flex flex-col justify-between group">
      <div>
        {/* Card Header: Company logo & Badges */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center space-x-3">
            {experience.company?.logo ? (
              <img
                src={experience.company.logo}
                alt={experience.company.name}
                className="w-12 h-12 object-contain rounded-xl p-1.5 bg-slate-50 border border-slate-100 flex-shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 flex-shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
            )}
            <div>
              <Link
                to={`/companies/${experience.company?.slug || ""}`}
                className="text-sm font-semibold text-slate-500 hover:text-brand-600 transition"
              >
                {experience.company?.name || "Company"}
              </Link>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition line-clamp-1">
                {experience.role}
              </h3>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <ResultBadge result={experience.result} />
            <OfferTypeBadge type={experience.offerType} />
          </div>
        </div>

        {/* Difficulty & Rounds Count */}
        <div className="flex items-center justify-between py-2.5 px-3 bg-slate-50 rounded-xl mb-4 text-xs text-slate-600">
          <div className="flex items-center space-x-1.5">
            <span className="font-medium text-slate-500">Difficulty:</span>
            <DifficultyStars difficulty={experience.overallDifficulty} size="sm" />
          </div>
          <div className="flex items-center space-x-1 font-medium">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span>{roundsCount} {roundsCount === 1 ? "Round" : "Rounds"}</span>
          </div>
        </div>

        {/* Tips snippet or Preview */}
        {experience.tips && (
          <p className="text-sm text-slate-600 line-clamp-2 mb-4 leading-relaxed italic">
            "{experience.tips}"
          </p>
        )}
      </div>

      {/* Footer: Author / Year & Actions */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          {experience.isAnonymous || !experience.author ? (
            <div className="flex items-center space-x-1.5 text-slate-400 font-medium">
              <User className="w-3.5 h-3.5" />
              <span>Anonymous Student</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5 font-medium text-slate-700">
              <div className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-[10px]">
                {experience.author.name.slice(0, 1)}
              </div>
              <span className="truncate max-w-[100px]">{experience.author.name}</span>
            </div>
          )}
          <span>•</span>
          <span className="flex items-center">
            <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
            {experience.year}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Upvote Pill */}
          <button
            onClick={handleUpvote}
            className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
              upvoted
                ? "bg-brand-50 text-brand-600 border border-brand-200"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${upvoted ? "fill-brand-600" : ""}`} />
            <span>{upvoteCount}</span>
          </button>

          {/* View Details Link */}
          <Link
            to={`/experiences/${experience._id}`}
            className="inline-flex items-center p-1.5 text-brand-600 hover:bg-brand-50 rounded-lg transition"
            title="Read full experience"
          >
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
