import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  ThumbsUp,
  Share2,
  Trash2,
  Edit,
  ArrowLeft,
  User,
  GraduationCap,
  Lightbulb,
  Layers,
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  ResultBadge,
  OfferTypeBadge,
  InterviewTypeBadge,
  StatusBadge,
} from "../components/common/Badge";
import { DifficultyStars } from "../components/common/DifficultyStars";
import { CompanyLogo } from "../components/common/CompanyLogo";
import { RoundItem } from "../components/experience/RoundItem";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ErrorState } from "../components/common/ErrorState";
import { Button } from "../components/common/Button";
import { Toast } from "../components/common/Toast";

export const ExperienceDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [upvoted, setUpvoted] = useState(false);
  const [upvoteCount, setUpvoteCount] = useState(0);

  const fetchExperience = useCallback(async () => {
    setLoading(true);
    setFetchError("");
    setNotFound(false);
    try {
      const res = await api.get(`/experiences/${id}`);
      setExperience(res.data);
      setUpvoted(res.data.hasUpvoted || false);
      setUpvoteCount(res.data.upvoteCount || 0);
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        setFetchError(
          err.response?.data?.message || "Failed to load interview experience."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchExperience();
  }, [fetchExperience]);

  const handleUpvote = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const prevUpvoted = upvoted;
    const prevCount = upvoteCount;
    setUpvoted(!prevUpvoted);
    setUpvoteCount(prevUpvoted ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      const res = await api.post(`/experiences/${id}/upvote`);
      setUpvoted(res.data.hasUpvoted);
      setUpvoteCount(res.data.upvoteCount);
    } catch {
      setUpvoted(prevUpvoted);
      setUpvoteCount(prevCount);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToast({ message: "Link copied to clipboard!", type: "success" });
    } catch {
      setToast({ message: "Unable to copy link automatically.", type: "info" });
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to permanently delete this experience?")) return;
    try {
      await api.delete(`/experiences/${id}`);
      navigate("/experiences");
    } catch (err) {
      setToast({
        message: err.response?.data?.message || "Failed to delete experience",
        type: "error",
      });
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage text="Loading interview details..." />;
  }

  if (fetchError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <ErrorState message={fetchError} onRetry={fetchExperience} />
      </div>
    );
  }

  if (notFound || !experience) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="bg-surface rounded-2xl border border-line p-8 shadow-card">
          <h2 className="text-2xl font-bold text-ink mb-2">Experience not found</h2>
          <p className="text-sm text-ink-secondary mb-6 leading-relaxed">
            This review might have been removed, or is currently awaiting moderator approval.
          </p>
          <Button to="/experiences" variant="primary" size="md">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Experiences</span>
          </Button>
        </div>
      </div>
    );
  }

  const isOwner = user && experience.author && user.id === experience.author._id;
  const canModify = isOwner || isAdmin;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />

      {/* Back link */}
      <div>
        <Link
          to="/experiences"
          className="inline-flex items-center text-sm font-medium text-ink-secondary hover:text-brand-600 transition"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to all experiences
        </Link>
      </div>

      {/* Main Experience Header Card */}
      <section className="bg-surface rounded-2xl border border-line p-4 sm:p-8 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between pb-6 border-b border-slate-100 gap-4">
          <div className="flex items-start space-x-3.5 sm:space-x-4 min-w-0 flex-1">
            <CompanyLogo
              src={experience.company?.logo}
              name={experience.company?.name || "Company"}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <Link
                to={`/companies/${experience.company?.slug || ""}`}
                className="text-sm font-medium text-brand-600 hover:text-brand-700 transition break-words"
              >
                {experience.company?.name || "Company"}
              </Link>
              <h1 className="text-[24px] sm:text-[32px] font-bold text-ink tracking-tight leading-tight mt-0.5 break-words">
                {experience.role}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ResultBadge result={experience.result} />
            <OfferTypeBadge type={experience.offerType} />
            <InterviewTypeBadge type={experience.interviewType} />
            {experience.status !== "approved" && (
              <StatusBadge status={experience.status} />
            )}
          </div>
        </div>

        {/* Metadata Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 pt-6">
          <div>
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider block mb-1.5">
              Interview Year
            </span>
            <div className="flex items-center text-sm font-semibold text-ink">
              <Calendar className="w-4 h-4 mr-1.5 text-brand-600" />
              {experience.year}
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider block mb-1.5">
              Overall Difficulty
            </span>
            <DifficultyStars difficulty={experience.overallDifficulty} size="sm" />
          </div>

          <div>
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider block mb-1.5">
              Total Rounds
            </span>
            <div className="flex items-center text-sm font-semibold text-ink">
              <Layers className="w-4 h-4 mr-1.5 text-accent-600" />
              {experience.rounds?.length || 0}{" "}
              {(experience.rounds?.length || 0) === 1 ? "Round" : "Rounds"}
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider block mb-1.5">
              Candidate
            </span>
            {experience.isAnonymous || !experience.author ? (
              <div className="flex items-center text-sm font-medium text-ink-secondary">
                <User className="w-4 h-4 mr-1.5 text-ink-muted" />
                Anonymous
              </div>
            ) : (
              <div className="flex items-center text-sm font-semibold text-ink">
                <GraduationCap className="w-4 h-4 mr-1.5 text-brand-600" />
                <span className="truncate">{experience.author.name}</span>
              </div>
            )}
          </div>
        </div>

        {/* Actions Bar */}
        <div className="mt-7 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <Button
              type="button"
              variant={upvoted ? "primary" : "secondary"}
              size="sm"
              onClick={handleUpvote}
              aria-pressed={upvoted}
            >
              <ThumbsUp className={`w-4 h-4 ${upvoted ? "fill-white" : ""}`} />
              <span>{upvoted ? "Upvoted" : "Upvote"}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-xs tabular-nums ${
                  upvoted ? "bg-white/20 text-white" : "bg-slate-100 text-ink"
                }`}
              >
                {upvoteCount}
              </span>
            </Button>

            <Button type="button" variant="secondary" size="sm" onClick={handleShare}>
              <Share2 className="w-4 h-4 text-ink-secondary" />
              <span>Share</span>
            </Button>
          </div>

          {canModify && (
            <div className="flex items-center space-x-2">
              {isOwner && (
                <Button
                  to={`/experiences/edit/${experience._id}`}
                  variant="secondary"
                  size="sm"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </Button>
              )}
              <Button type="button" variant="danger-soft" size="sm" onClick={handleDelete}>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Preparation Tips Callout */}
      {experience.tips && (
        <section className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 sm:p-7">
          <div className="flex items-start space-x-3 sm:space-x-3.5">
            <div className="w-9 h-9 rounded-xl bg-semantic-warning text-white flex items-center justify-center flex-shrink-0 shadow-sm mt-0.5">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div className="space-y-1.5 min-w-0 flex-1">
              <h2 className="text-lg font-semibold text-amber-950">
                Candidate Preparation Tips
              </h2>
              <p className="text-[15px] text-amber-950/90 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                {experience.tips}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Interview Rounds Timeline */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-ink tracking-tight">
            Interview Rounds Breakdown
          </h2>
          <p className="text-sm text-ink-secondary mt-0.5">
            Step-by-step overview of each interview round and the questions asked
          </p>
        </div>

        <div className="relative space-y-5 before:hidden sm:before:block before:absolute before:left-[13px] before:top-8 before:bottom-8 before:w-px before:bg-line">
          {experience.rounds?.map((round, idx) => (
            <RoundItem key={idx} round={round} index={idx} />
          ))}
        </div>
      </section>
    </div>
  );
};
