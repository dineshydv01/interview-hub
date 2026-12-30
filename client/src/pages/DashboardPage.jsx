import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  User,
  Layers,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Edit,
  Trash2,
  ExternalLink,
  Lock,
  Save,
  Calendar,
  XCircle,
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import {
  StatusBadge,
  ResultBadge,
  OfferTypeBadge,
  InterviewTypeBadge,
} from "../components/common/Badge";
import { CompanyLogo } from "../components/common/CompanyLogo";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { Toast } from "../components/common/Toast";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { Button } from "../components/common/Button";
import { FormField, Input } from "../components/common/FormControls";

export const DashboardPage = () => {
  const { user, updateCurrentUser } = useAuth();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState("submissions");
  const [myExperiences, setMyExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [toast, setToast] = useState({
    message: location.state?.message || "",
    type: "success",
  });

  // Profile form state synced when user updates
  const [name, setName] = useState(user?.name || "");
  const [branch, setBranch] = useState(user?.branch || "");
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBranch(user.branch || "");
      setGraduationYear(user.graduationYear || "");
      setAvatar(user.avatar || "");
    }
  }, [user]);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    setFetchError("");
    try {
      const res = await api.get("/experiences/my");
      setMyExperiences(res.data || []);
    } catch (err) {
      setFetchError(err.response?.data?.message || "Failed to load your submissions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this submission?")) return;
    try {
      await api.delete(`/experiences/${id}`);
      setMyExperiences((prev) => prev.filter((exp) => exp._id !== id));
      setToast({ message: "Submission deleted successfully", type: "success" });
    } catch (err) {
      setToast({
        message: err.response?.data?.message || "Failed to delete submission",
        type: "error",
      });
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setToast({ message: "Full name cannot be empty", type: "error" });
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.put("/auth/profile", {
        name: name.trim(),
        branch: branch.trim(),
        graduationYear: graduationYear ? Number(graduationYear) : undefined,
        avatar: avatar.trim(),
      });
      updateCurrentUser(res.data.user);
      setToast({ message: "Profile updated successfully!", type: "success" });
    } catch (err) {
      setToast({
        message: err.response?.data?.message || "Failed to update profile",
        type: "error",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setToast({ message: "Please fill in all password fields", type: "error" });
      return;
    }
    if (newPassword.length < 6) {
      setToast({ message: "New password must be at least 6 characters", type: "error" });
      return;
    }
    setSavingPassword(true);
    try {
      await api.put("/auth/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setToast({ message: "Password updated successfully!", type: "success" });
    } catch (err) {
      setToast({
        message: err.response?.data?.message || "Failed to change password",
        type: "error",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const approvedCount = myExperiences.filter((e) => e.status === "approved").length;
  const pendingCount = myExperiences.filter((e) => e.status === "pending").length;
  const rejectedCount = myExperiences.filter((e) => e.status === "rejected").length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />

      {/* Profile Overview Card */}
      <section className="bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center space-x-4 min-w-0">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-16 h-16 rounded-2xl object-cover border border-line shadow-sm flex-shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-brand-100 text-brand-700 font-bold flex items-center justify-center text-xl flex-shrink-0">
                {user?.name?.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-[28px] font-bold text-ink tracking-tight truncate">
                  {user?.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700 capitalize border border-brand-200/80">
                  {user?.role}
                </span>
              </div>
              <p className="text-[13px] text-ink-secondary mt-1 truncate">
                {user?.email}
                {user?.branch ? ` • ${user.branch}` : ""}
                {user?.graduationYear ? ` • Class of ${user.graduationYear}` : ""}
              </p>
            </div>
          </div>

          <Button to="/experiences/new" variant="primary" size="md" className="self-start sm:self-auto">
            <PlusCircle className="w-4 h-4" />
            <span>Share Experience</span>
          </Button>
        </div>

        {/* Submission Status Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-5 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-3.5 sm:p-4 border border-line">
            <span className="text-xs font-medium text-ink-secondary flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-semantic-success" />
              <span className="truncate">Approved</span>
            </span>
            <p className="text-xl sm:text-2xl font-bold text-ink mt-1 tabular-nums">
              {loading ? "—" : approvedCount}
            </p>
          </div>
          <div className="bg-slate-50 rounded-xl p-3.5 sm:p-4 border border-line">
            <span className="text-xs font-medium text-ink-secondary flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-semantic-warning" />
              <span className="truncate">Pending</span>
            </span>
            <p className="text-xl sm:text-2xl font-bold text-ink mt-1 tabular-nums">
              {loading ? "—" : pendingCount}
            </p>
          </div>
          <div className="bg-slate-50 rounded-xl p-3.5 sm:p-4 border border-line">
            <span className="text-xs font-medium text-ink-secondary flex items-center gap-1.5">
              <XCircle className="w-3.5 h-3.5 text-semantic-error" />
              <span className="truncate">Needs Revision</span>
            </span>
            <p className="text-xl sm:text-2xl font-bold text-ink mt-1 tabular-nums">
              {loading ? "—" : rejectedCount}
            </p>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="flex items-center space-x-2 border-b border-line overflow-x-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "submissions"}
          onClick={() => setActiveTab("submissions")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition ${
            activeTab === "submissions"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-ink-secondary hover:text-ink"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>My Submissions ({myExperiences.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "profile"}
          onClick={() => setActiveTab("profile")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition ${
            activeTab === "profile"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-ink-secondary hover:text-ink"
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile & Security</span>
        </button>
      </div>

      {/* Tab 1: My Submissions */}
      {activeTab === "submissions" && (
        <div className="space-y-4">
          {fetchError ? (
            <ErrorState message={fetchError} onRetry={fetchSubmissions} />
          ) : loading ? (
            <LoadingSpinner text="Loading your submissions..." />
          ) : myExperiences.length > 0 ? (
            myExperiences.map((exp) => (
              <article
                key={exp._id}
                className="bg-surface rounded-2xl border border-line p-5 sm:p-6 shadow-card hover:border-slate-300 transition space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <CompanyLogo
                      src={exp.company?.logo}
                      name={exp.company?.name || "Company"}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[17px] font-semibold text-ink break-words">
                        {exp.role}{" "}
                        <span className="font-normal text-ink-secondary">
                          at {exp.company?.name}
                        </span>
                      </h3>
                      <div className="flex items-center space-x-2 text-xs text-ink-secondary mt-0.5">
                        <span className="inline-flex items-center">
                          <Calendar className="w-3.5 h-3.5 mr-1 text-ink-muted" />
                          {exp.year}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span>{exp.rounds?.length || 0} Rounds</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    <StatusBadge status={exp.status} />
                    <ResultBadge result={exp.result} />
                    <OfferTypeBadge type={exp.offerType} />
                    <InterviewTypeBadge type={exp.interviewType} />
                  </div>
                </div>

                {/* Rejection Feedback */}
                {exp.status === "rejected" && exp.rejectionReason && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-[13px] text-rose-800 flex items-start space-x-2.5">
                    <AlertCircle className="w-4 h-4 text-semantic-error flex-shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1 break-words">
                      <p className="font-semibold">Moderator Feedback:</p>
                      <p className="mt-0.5 text-rose-700">{exp.rejectionReason}</p>
                      <p className="mt-1 text-xs text-rose-600">
                        Edit your submission below to address feedback and resubmit for review.
                      </p>
                    </div>
                  </div>
                )}

                {/* Pending Notice */}
                {exp.status === "pending" && (
                  <div className="p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl text-[13px] text-amber-800 flex items-center space-x-2.5">
                    <Clock className="w-4 h-4 text-semantic-warning flex-shrink-0" />
                    <span>
                      Pending moderator review. It will appear publicly once approved.
                    </span>
                  </div>
                )}

                {/* Footer Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-ink-muted">
                    Submitted on {new Date(exp.createdAt).toLocaleDateString()}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button to={`/experiences/${exp._id}`} variant="secondary" size="sm">
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View</span>
                    </Button>

                    <Button to={`/experiences/edit/${exp._id}`} variant="soft" size="sm">
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Button>

                    <Button
                      type="button"
                      variant="danger-soft"
                      size="sm"
                      onClick={() => handleDelete(exp._id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <EmptyState
              icon={Layers}
              title="You haven't shared any interview experiences yet"
              description="Share your interview round debriefs to help fellow engineering students prepare."
              actionLabel="Share Your First Experience"
              actionLink="/experiences/new"
            />
          )}
        </div>
      )}

      {/* Tab 2: Profile & Security */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface rounded-2xl border border-line p-6 sm:p-7 shadow-card space-y-5">
            <h2 className="text-lg font-semibold text-ink pb-3 border-b border-slate-100">
              Personal Information
            </h2>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <FormField label="Full Name" htmlFor="prof-name" required>
                <Input
                  id="prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </FormField>

              <FormField label="Academic Branch" htmlFor="prof-branch">
                <Input
                  id="prof-branch"
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g. Computer Science and Engineering"
                />
              </FormField>

              <FormField label="Graduation Year" htmlFor="prof-grad">
                <Input
                  id="prof-grad"
                  type="number"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  placeholder="2025"
                  min="2015"
                  max="2035"
                />
              </FormField>

              <FormField label="Avatar Image URL" htmlFor="prof-avatar">
                <Input
                  id="prof-avatar"
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://..."
                />
              </FormField>

              <Button type="submit" variant="primary" size="md" disabled={savingProfile}>
                <Save className="w-4 h-4" />
                <span>{savingProfile ? "Saving..." : "Save Changes"}</span>
              </Button>
            </form>
          </div>

          <div className="bg-surface rounded-2xl border border-line p-6 sm:p-7 shadow-card space-y-5 self-start">
            <h2 className="text-lg font-semibold text-ink pb-3 border-b border-slate-100">
              Security & Password
            </h2>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <FormField label="Current Password" htmlFor="sec-current" required>
                <Input
                  id="sec-current"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </FormField>

              <FormField
                label="New Password"
                htmlFor="sec-new"
                required
                hint="Minimum 6 characters"
              >
                <Input
                  id="sec-new"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </FormField>

              <Button type="submit" variant="dark" size="md" disabled={savingPassword}>
                <Lock className="w-4 h-4" />
                <span>{savingPassword ? "Updating..." : "Update Password"}</span>
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
