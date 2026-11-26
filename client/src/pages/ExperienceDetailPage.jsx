import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Building2,
  Calendar,
  ThumbsUp,
  Share2,
  Trash2,
  Edit,
  ArrowLeft,
  User,
  GraduationCap,
  Lightbulb,
  Clock,
  Layers,
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { ResultBadge, OfferTypeBadge, StatusBadge } from "../components/common/Badge";
import { DifficultyStars } from "../components/common/DifficultyStars";
import { RoundItem } from "../components/experience/RoundItem";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { Toast } from "../components/common/Toast";

export const ExperienceDetailPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [upvoted, setUpvoted] = useState(false);
  const [upvoteCount, setUpvoteCount] = useState(0);

  useEffect(() => {
    const fetchExperience = async () => {
      try {
        const res = await api.get(`/experiences/${id}`);
        setExperience(res.data);
        setUpvoted(res.data.hasUpvoted || false);
        setUpvoteCount(res.data.upvoteCount || 0);
      } catch (err) {
        console.error("Fetch detail error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchExperience();
  }, [id]);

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

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setToast({ message: "Link copied to clipboard!", type: "success" });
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

  if (!experience) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Experience not found</h2>
        <p className="text-slate-500 mb-6">
          This review might have been removed, or is currently awaiting moderator approval.
        </p>
        <Link
          to="/experiences"
          className="inline-flex items-center px-4 py-2 bg-brand-600 text-white rounded-lg font-semibold"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Experiences
        </Link>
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
          className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-brand-600 transition"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to all experiences
        </Link>
      </div>

      {/* Main Experience Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div className="flex items-center space-x-4">
            {experience.company?.logo ? (
              <img
                src={experience.company.logo}
                alt={experience.company.name}
                className="w-16 h-16 object-contain rounded-2xl p-2 bg-slate-50 border border-slate-200 flex-shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 flex-shrink-0">
                <Building2 className="w-8 h-8" />
              </div>
            )}
            <div>
              <Link
                to={`/companies/${experience.company?.slug || ""}`}
                className="text-sm font-bold text-slate-500 hover:text-brand-600 transition"
              >
                {experience.company?.name || "Company"}
              </Link>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {experience.role}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ResultBadge result={experience.result} />
            <OfferTypeBadge type={experience.offerType} />
            {experience.status !== "approved" && (
              <StatusBadge status={experience.status} />
            )}
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-sm">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Interview Year
            </span>
            <div className="flex items-center font-bold text-slate-800">
              <Calendar className="w-4 h-4 mr-1.5 text-brand-600" />
              {experience.year}
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Overall Difficulty
            </span>
            <DifficultyStars difficulty={experience.overallDifficulty} size="sm" />
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Total Rounds
            </span>
            <div className="flex items-center font-bold text-slate-800">
              <Layers className="w-4 h-4 mr-1.5 text-indigo-600" />
              {experience.rounds?.length || 0} Rounds
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Candidate
            </span>
            {experience.isAnonymous || !experience.author ? (
              <div className="flex items-center font-medium text-slate-500">
                <User className="w-4 h-4 mr-1.5 text-slate-400" />
                Anonymous
              </div>
            ) : (
              <div className="flex items-center font-bold text-slate-800">
                <GraduationCap className="w-4 h-4 mr-1.5 text-brand-600" />
                {experience.author.name}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons Bar */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={handleUpvote}
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                upvoted
                  ? "bg-brand-600 text-white shadow-md shadow-brand-500/20"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              <ThumbsUp className={`w-4 h-4 ${upvoted ? "fill-white" : ""}`} />
              <span>{upvoted ? "Upvoted" : "Upvote"}</span>
              <span className="px-1.5 py-0.5 rounded-md bg-black/10 text-xs ml-1">
                {upvoteCount}
              </span>
            </button>

            <button
              onClick={handleShare}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-xl shadow-sm transition"
            >
              <Share2 className="w-4 h-4 text-slate-500" />
              <span>Share</span>
            </button>
          </div>

          {canModify && (
            <div className="flex items-center space-x-2">
              {isOwner && (
                <Link
                  to={`/experiences/edit/${experience._id}`}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </Link>
              )}
              <button
                onClick={handleDelete}
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-xl transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preparation Advice & Tips Section */}
      {experience.tips && (
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <Lightbulb className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-amber-950">
              Candidate Preparation Advice & Tips
            </h3>
          </div>
          <p className="text-slate-800 text-sm sm:text-base leading-relaxed whitespace-pre-line pl-12 font-medium">
            {experience.tips}
          </p>
        </div>
      )}

      {/* Rounds Breakdown */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Interview Rounds Breakdown
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            Step-by-step description of questions and assessments encountered
          </p>
        </div>

        <div className="space-y-4">
          {experience.rounds?.map((round, idx) => (
            <RoundItem key={idx} round={round} index={idx} />
          ))}
        </div>
      </div>
    </div>
  );
};
