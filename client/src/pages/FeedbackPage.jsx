import React, { useState, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import {
  MessageSquarePlus,
  Send,
  CheckCircle2,
  AlertCircle,
  Lock,
  Clock,
  Star,
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { DifficultyStars } from "../components/common/DifficultyStars";
import { FormField, Select, Textarea } from "../components/common/FormControls";
import { Button } from "../components/common/Button";
import { Toast } from "../components/common/Toast";
import { LoadingSpinner } from "../components/common/LoadingSpinner";

const CATEGORIES = [
  "General Feedback",
  "Bug Report",
  "Feature Request",
  "UI/Design Improvement",
  "Performance Issue",
  "Other",
];

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/80",
  reviewed: "bg-blue-50 text-blue-700 border-blue-200/80",
  resolved: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
};

export const FeedbackPage = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const [category, setCategory] = useState("General Feedback");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const [myFeedback, setMyFeedback] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const fetchMyFeedback = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoadingHistory(true);
    try {
      const res = await api.get("/feedback/my");
      setMyFeedback(res.data || []);
    } catch (err) {
      console.error("Error loading feedback history:", err);
    } finally {
      setLoadingHistory(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchMyFeedback();
  }, [fetchMyFeedback]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmittedSuccess(false);

    if (!category) {
      setError("Please select a feedback category.");
      return;
    }
    if (!rating || rating < 1 || rating > 5) {
      setError("Please select an overall rating between 1 and 5 stars.");
      return;
    }
    if (!message.trim() || message.trim().length < 5) {
      setError("Please enter a feedback message (at least 5 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/feedback", {
        category,
        rating,
        message: message.trim(),
        suggestion: suggestion.trim(),
      });
      setMessage("");
      setSuggestion("");
      setRating(5);
      setCategory("General Feedback");
      setSubmittedSuccess(true);
      setToast({
        message: res.data.message || "Thank you! Your feedback has been submitted.",
        type: "success",
      });
      fetchMyFeedback();
    } catch (err) {
      const errMsg =
        err.response?.data?.message || "Failed to submit feedback. Please try again.";
      setError(errMsg);
      setToast({ message: errMsg, type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />

      {/* Page Heading */}
      <div className="pb-6 border-b border-line">
        <div className="flex items-start sm:items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-200/80 text-brand-600 flex items-center justify-center flex-shrink-0">
            <MessageSquarePlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[26px] sm:text-[32px] font-bold text-ink tracking-tight leading-tight">
              Student Feedback
            </h1>
            <p className="text-ink-secondary text-sm mt-1">
              Your feedback helps us fix bugs, refine the UI, and prioritize features that
              make interview preparation easier for everyone.
            </p>
          </div>
        </div>
      </div>

      {/* Form or Sign-In Prompt */}
      {!isAuthenticated ? (
        <div className="bg-surface rounded-2xl border border-line p-8 text-center shadow-card max-w-lg mx-auto space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-ink">
            Sign in to submit feedback
          </h2>
          <p className="text-sm text-ink-secondary leading-relaxed">
            To prevent spam and let you track the status of your suggestions, please sign
            in with your student account.
          </p>
          <div className="pt-1">
            <Button
              to="/login"
              state={{ from: location }}
              variant="primary"
              size="md"
            >
              Sign In to Continue
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Feedback Form */}
          <div className="lg:col-span-3 bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-card space-y-6">
            <h2 className="text-lg font-semibold text-ink pb-3 border-b border-slate-100">
              Share Your Thoughts
            </h2>

            {submittedSuccess && (
              <div
                role="status"
                className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start space-x-2.5"
              >
                <CheckCircle2 className="w-5 h-5 text-semantic-success flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Feedback received!</p>
                  <p className="text-[13px] text-emerald-700 mt-0.5">
                    Thank you for helping improve Interview Experience Hub.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-medium flex items-start space-x-2.5"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <FormField label="Feedback Category" htmlFor="fb-category" required>
                <Select
                  id="fb-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Select>
              </FormField>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[13px] font-medium text-ink">
                    Overall Rating <span className="text-rose-600">*</span>
                  </span>
                  <span className="text-xs font-semibold text-brand-700">
                    {rating} of 5 Stars
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 p-3.5 bg-slate-50 rounded-xl border border-line">
                  <DifficultyStars
                    difficulty={rating}
                    interactive
                    size="lg"
                    onChange={(val) => setRating(val)}
                  />
                  <span className="text-xs text-ink-secondary">
                    Tap a star to rate your experience
                  </span>
                </div>
              </div>

              <FormField label="Feedback Message" htmlFor="fb-message" required>
                <Textarea
                  id="fb-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you like, what problems you faced, or what improvements you would like to see..."
                />
              </FormField>

              <FormField
                label="Optional Feature Suggestions"
                htmlFor="fb-suggestion"
                hint="Optional — mention any feature you'd like to see in future updates."
              >
                <Textarea
                  id="fb-suggestion"
                  rows={2}
                  value={suggestion}
                  onChange={(e) => setSuggestion(e.target.value)}
                  placeholder="e.g. Company-wise salary insights, bookmarking experiences..."
                />
              </FormField>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting}
                className="w-full sm:w-auto"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? "Submitting..." : "Submit Feedback"}</span>
              </Button>
            </form>
          </div>

          {/* User's Recent Feedback History */}
          <div className="lg:col-span-2 bg-surface rounded-2xl border border-line p-6 shadow-card space-y-4">
            <h2 className="text-base font-semibold text-ink pb-3 border-b border-slate-100">
              Your Recent Feedback
            </h2>

            {loadingHistory ? (
              <LoadingSpinner text="Loading history..." />
            ) : myFeedback.length > 0 ? (
              <div className="space-y-3">
                {myFeedback.map((item) => (
                  <div
                    key={item._id}
                    className="p-3.5 bg-slate-50 rounded-xl border border-line space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink truncate">
                        {item.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium border capitalize flex-shrink-0 ${
                          STATUS_STYLES[item.status] || STATUS_STYLES.pending
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 text-xs text-amber-500">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs text-ink-secondary line-clamp-3 leading-relaxed">
                      {item.message}
                    </p>
                    <p className="text-[11px] text-ink-muted flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-secondary py-4">
                You haven't submitted any feedback yet.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
