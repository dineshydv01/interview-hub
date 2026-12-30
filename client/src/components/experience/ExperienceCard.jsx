import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ThumbsUp, Calendar, User, ArrowRight, Layers } from "lucide-react";
import { ResultBadge, OfferTypeBadge, InterviewTypeBadge } from "../common/Badge";
import { DifficultyStars } from "../common/DifficultyStars";
import { CompanyLogo } from "../common/CompanyLogo";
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
      setUpvoted(prevUpvoted);
      setUpvoteCount(prevCount);
    } finally {
      setIsLiking(false);
    }
  };

  const roundsCount = experience.rounds?.length || 0;

  return (
    <article className="bg-surface rounded-2xl border border-line shadow-card hover:border-brand-300 hover:shadow-card-hover transition-all duration-200 p-4 sm:p-6 flex flex-col justify-between group min-w-0">
      <div className="min-w-0">
        {/* Card Header: Company Logo, Title & Badges */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
          <div className="flex items-start space-x-3 min-w-0 flex-1">
            <CompanyLogo
              src={experience.company?.logo}
              name={experience.company?.name || "Company"}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <Link
                to={`/companies/${experience.company?.slug || ""}`}
                className="text-[13px] font-medium text-ink-secondary hover:text-brand-600 transition-colors block truncate"
              >
                {experience.company?.name || "Company"}
              </Link>
              <Link to={`/experiences/${experience._id}`} className="block">
                <h3 className="text-[17px] sm:text-[18px] font-semibold text-ink group-hover:text-brand-600 transition-colors leading-snug line-clamp-2 break-words mt-0.5">
                  {experience.role}
                </h3>
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-1.5 flex-shrink-0">
            <ResultBadge result={experience.result} />
            <div className="flex flex-wrap items-center sm:justify-end gap-1.5">
              <OfferTypeBadge type={experience.offerType} />
              <InterviewTypeBadge type={experience.interviewType} />
            </div>
          </div>
        </div>

        {/* Difficulty & Rounds Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 px-3 sm:px-3.5 bg-slate-50 border border-slate-100 rounded-xl mb-4 text-[13px] text-ink-secondary">
          <div className="flex items-center space-x-1.5">
            <span className="font-medium">Difficulty</span>
            <DifficultyStars difficulty={experience.overallDifficulty} size="sm" />
          </div>
          <div className="flex items-center space-x-1.5 font-medium text-ink">
            <Layers className="w-3.5 h-3.5 text-brand-600" />
            <span>
              {roundsCount} {roundsCount === 1 ? "Round" : "Rounds"}
            </span>
          </div>
        </div>

        {/* Preparation Tips Snippet */}
        {experience.tips ? (
          <p className="text-sm text-ink-secondary line-clamp-2 mb-5 leading-relaxed">
            “{experience.tips}”
          </p>
        ) : (
          <p className="text-sm text-ink-muted line-clamp-2 mb-5 leading-relaxed">
            View complete round-by-round breakdown and questions asked during this process.
          </p>
        )}
      </div>

      {/* Footer: Author, Year, Upvote & Link */}
      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[13px] text-ink-secondary">
        <div className="flex items-center space-x-2 min-w-0">
          {experience.isAnonymous || !experience.author ? (
            <div className="flex items-center space-x-1.5 text-ink-muted font-medium truncate">
              <User className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">Anonymous</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5 font-medium text-ink min-w-0">
              <div className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold text-[10px] flex-shrink-0">
                {experience.author.name.slice(0, 1).toUpperCase()}
              </div>
              <span className="truncate max-w-[110px]">{experience.author.name}</span>
            </div>
          )}
          <span className="text-slate-300">•</span>
          <span className="flex items-center flex-shrink-0">
            <Calendar className="w-3.5 h-3.5 mr-1 text-ink-muted" />
            {experience.year}
          </span>
        </div>

        <div className="flex items-center space-x-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={handleUpvote}
            aria-label={upvoted ? "Remove upvote" : "Upvote experience"}
            aria-pressed={upvoted}
            className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition min-h-[32px] ${
              upvoted
                ? "bg-brand-50 text-brand-600 border border-brand-200"
                : "bg-slate-100/80 text-ink-secondary hover:bg-slate-200/70 hover:text-ink"
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${upvoted ? "fill-brand-600" : ""}`} />
            <span className="tabular-nums">{upvoteCount}</span>
          </button>

          <Link
            to={`/experiences/${experience._id}`}
            aria-label={`Read ${experience.role} experience at ${experience.company?.name || "company"}`}
            className="inline-flex items-center justify-center w-8 h-8 text-brand-600 hover:bg-brand-50 rounded-lg transition"
          >
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
};
