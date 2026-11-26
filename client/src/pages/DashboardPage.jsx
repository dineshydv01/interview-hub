import React, { useState, useEffect } from "react";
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
  Building2,
  Calendar,
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { StatusBadge, ResultBadge, OfferTypeBadge } from "../components/common/Badge";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { Toast } from "../components/common/Toast";
import { EmptyState } from "../components/common/EmptyState";

export const DashboardPage = () => {
  const { user, updateCurrentUser } = useAuth();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState("submissions"); // "submissions" | "profile"
  const [myExperiences, setMyExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({
    message: location.state?.message || "",
    type: "success",
  });

  // Profile form state
  const [name, setName] = useState(user?.name || "");
  const [branch, setBranch] = useState(user?.branch || "");
  const [graduationYear, setGraduationYear] = useState(user?.graduationYear || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const res = await api.get("/experiences/my");
        setMyExperiences(res.data || []);
      } catch (err) {
        console.error("Error fetching my experiences:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this submission?")) return;
    try {
      await api.delete(`/experiences/${id}`);
      setMyExperiences(myExperiences.filter((exp) => exp._id !== id));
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
    setSavingProfile(true);
    try {
      const res = await api.put("/auth/profile", {
        name,
        branch,
        graduationYear: graduationYear ? Number(graduationYear) : undefined,
        avatar,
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />

      {/* User Header Profile Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-sm"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-brand-100 text-brand-700 font-extrabold flex items-center justify-center text-xl shadow-sm">
              {user?.name?.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-extrabold text-slate-900">{user?.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 capitalize border border-brand-200">
                {user?.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {user?.email} • {user?.branch || "Student"} • Graduating {user?.graduationYear || "N/A"}
            </p>
          </div>
        </div>

        <Link
          to="/experiences/new"
          className="inline-flex items-center px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm rounded-xl shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4 mr-1.5" />
          Share New Experience
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("submissions")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-bold text-sm transition ${
            activeTab === "submissions"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>My Submissions ({myExperiences.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("profile")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-bold text-sm transition ${
            activeTab === "profile"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile & Account</span>
        </button>
      </div>

      {/* Tab 1: Submissions */}
      {activeTab === "submissions" && (
        <div className="space-y-4">
          {loading ? (
            <LoadingSpinner text="Loading your submissions..." />
          ) : myExperiences.length > 0 ? (
            myExperiences.map((exp) => (
              <div
                key={exp._id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-slate-300 transition space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-3">
                    {exp.company?.logo ? (
                      <img
                        src={exp.company.logo}
                        alt={exp.company.name}
                        className="w-10 h-10 object-contain p-1 bg-slate-50 rounded-xl border border-slate-100"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                        <Building2 className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        {exp.role} <span className="font-normal text-slate-500">at {exp.company?.name}</span>
                      </h3>
                      <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
                        <span className="flex items-center">
                          <Calendar className="w-3.5 h-3.5 mr-1" />
                          {exp.year}
                        </span>
                        <span>•</span>
                        <span>{exp.rounds?.length || 0} Rounds</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 self-start sm:self-auto">
                    <StatusBadge status={exp.status} />
                    <ResultBadge result={exp.result} />
                  </div>
                </div>

                {/* Rejection Alert if rejected */}
                {exp.status === "rejected" && exp.rejectionReason && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Moderator Feedback / Reason for Rejection:</p>
                      <p className="mt-0.5 text-rose-700">{exp.rejectionReason}</p>
                      <p className="mt-1 text-[11px] text-rose-500">
                        You can click "Edit" below to update your submission and submit it for re-review.
                      </p>
                    </div>
                  </div>
                )}

                {/* Pending notice */}
                {exp.status === "pending" && (
                  <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-xl text-xs text-amber-800 flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>
                      Pending moderator review. It will become visible on the public feed once approved.
                    </span>
                  </div>
                )}

                {/* Action buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="text-slate-400">
                    Submitted on {new Date(exp.createdAt).toLocaleDateString()}
                  </div>

                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/experiences/${exp._id}`}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View</span>
                    </Link>

                    <Link
                      to={`/experiences/edit/${exp._id}`}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold rounded-lg transition"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Link>

                    <button
                      onClick={() => handleDelete(exp._id)}
                      className="inline-flex items-center space-x-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold rounded-lg transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              icon={Layers}
              title="You haven't shared any interview experiences yet"
              description="Share your interview round debriefs to help fellow engineering students prepare!"
              actionLabel="Share Your First Experience"
              actionLink="/experiences/new"
            />
          )}
        </div>
      )}

      {/* Tab 2: Profile & Account Settings */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* General Profile */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
              Personal Information
            </h3>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Academic Branch
                </label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g. Computer Science and Engineering"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Graduation Year
                </label>
                <input
                  type="number"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  placeholder="2025"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Avatar Image URL
                </label>
                <input
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 font-medium text-slate-800"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm transition disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5 mr-1.5" />
                <span>{savingProfile ? "Saving..." : "Save Changes"}</span>
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
              Security & Password
            </h3>

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 font-medium text-slate-800"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition disabled:opacity-50"
              >
                <Lock className="w-3.5 h-3.5 mr-1.5" />
                <span>{savingPassword ? "Updating..." : "Update Password"}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
