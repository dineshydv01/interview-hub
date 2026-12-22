import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  Building2,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Plus,
  Trash2,
  Edit,
} from "lucide-react";
import api from "../api/client";
import { StatusBadge, ResultBadge, CompanyTypeBadge } from "../components/common/Badge";
import { CompanyLogo } from "../components/common/CompanyLogo";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { Toast } from "../components/common/Toast";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { Button } from "../components/common/Button";
import { Modal } from "../components/common/Modal";
import { FormField, Input, Select, Textarea } from "../components/common/FormControls";

export const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState("reviews");
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Reviews Tab
  const [reviewStatus, setReviewStatus] = useState("pending");
  const [experiences, setExperiences] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState("");
  const [selectedExperience, setSelectedExperience] = useState(null);
  const [rejectionModal, setRejectionModal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Companies Tab
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [companiesError, setCompaniesError] = useState("");
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [companyForm, setCompanyForm] = useState({
    name: "",
    logo: "",
    type: "product",
    description: "",
    website: "",
    location: "",
  });

  // Users Tab
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState("");

  const [toast, setToast] = useState({ message: "", type: "success" });

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchReviews = useCallback(async () => {
    setLoadingReviews(true);
    setReviewsError("");
    try {
      const res = await api.get(`/admin/experiences?status=${reviewStatus}&limit=30`);
      setExperiences(res.data.experiences || []);
    } catch (err) {
      setReviewsError(err.response?.data?.message || "Failed to load review queue.");
    } finally {
      setLoadingReviews(false);
    }
  }, [reviewStatus]);

  const fetchCompanies = useCallback(async () => {
    setLoadingCompanies(true);
    setCompaniesError("");
    try {
      const res = await api.get("/companies");
      setCompanies(res.data || []);
    } catch (err) {
      setCompaniesError(err.response?.data?.message || "Failed to load companies.");
    } finally {
      setLoadingCompanies(false);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    setUsersError("");
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data || []);
    } catch (err) {
      setUsersError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (activeTab === "reviews") fetchReviews();
    if (activeTab === "companies") fetchCompanies();
    if (activeTab === "users") fetchUsers();
  }, [activeTab, fetchReviews, fetchCompanies, fetchUsers]);

  const handleApprove = async (expId) => {
    try {
      await api.put(`/admin/experiences/${expId}/status`, { status: "approved" });
      setToast({ message: "Experience approved and published!", type: "success" });
      fetchReviews();
      fetchStats();
      if (selectedExperience?._id === expId) setSelectedExperience(null);
    } catch (err) {
      setToast({ message: err.response?.data?.message || "Failed to approve", type: "error" });
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      setToast({ message: "Please provide a reason for rejection", type: "error" });
      return;
    }
    try {
      await api.put(`/admin/experiences/${rejectionModal._id}/status`, {
        status: "rejected",
        rejectionReason: rejectionReason.trim(),
      });
      setToast({ message: "Experience rejected with feedback.", type: "info" });
      setRejectionModal(null);
      setRejectionReason("");
      fetchReviews();
      fetchStats();
    } catch (err) {
      setToast({ message: err.response?.data?.message || "Failed to reject", type: "error" });
    }
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    if (!companyForm.name.trim()) {
      setToast({ message: "Company name is required", type: "error" });
      return;
    }
    try {
      if (editingCompany) {
        await api.put(`/companies/id/${editingCompany._id}`, companyForm);
        setToast({ message: "Company updated successfully", type: "success" });
      } else {
        await api.post("/companies", companyForm);
        setToast({ message: "Company created successfully", type: "success" });
      }
      setShowCompanyModal(false);
      setEditingCompany(null);
      setCompanyForm({
        name: "",
        logo: "",
        type: "product",
        description: "",
        website: "",
        location: "",
      });
      fetchCompanies();
      fetchStats();
    } catch (err) {
      setToast({ message: err.response?.data?.message || "Failed to save company", type: "error" });
    }
  };

  const handleDeleteCompany = async (companyId) => {
    if (!window.confirm("Are you sure you want to delete this company?")) return;
    try {
      await api.delete(`/companies/id/${companyId}`);
      setToast({ message: "Company deleted successfully", type: "success" });
      fetchCompanies();
      fetchStats();
    } catch (err) {
      setToast({
        message: err.response?.data?.message || "Failed to delete company",
        type: "error",
      });
    }
  };

  const handleToggleUserRole = async (userId, currentRole) => {
    const nextRole = currentRole === "admin" ? "student" : "admin";
    if (!window.confirm(`Change this user's role to ${nextRole.toUpperCase()}?`)) return;
    try {
      await api.put(`/admin/users/${userId}/role`, { role: nextRole });
      setToast({ message: `User role updated to ${nextRole}`, type: "success" });
      fetchUsers();
    } catch (err) {
      setToast({ message: err.response?.data?.message || "Failed to change role", type: "error" });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />

      {/* Header */}
      <div className="pb-6 border-b border-line">
        <div className="flex items-center space-x-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-semantic-warning flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[26px] sm:text-[32px] font-bold text-ink tracking-tight leading-tight">
              Admin Moderation Portal
            </h1>
            <p className="text-ink-secondary text-sm mt-0.5">
              Review student submissions, manage company profiles, and oversee user roles
            </p>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface rounded-2xl border border-line p-5 shadow-card">
          <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider block mb-2">
            Pending Reviews
          </span>
          <div className="flex items-center text-2xl sm:text-3xl font-bold text-semantic-warning tabular-nums">
            <Clock className="w-6 h-6 mr-2.5" />
            {loadingStats ? "—" : stats?.pendingReviews ?? 0}
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-line p-5 shadow-card">
          <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider block mb-2">
            Approved & Live
          </span>
          <div className="flex items-center text-2xl sm:text-3xl font-bold text-semantic-success tabular-nums">
            <CheckCircle2 className="w-6 h-6 mr-2.5" />
            {loadingStats ? "—" : stats?.approvedReviews ?? 0}
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-line p-5 shadow-card">
          <span className="text-xs font-semibold text-ink-secondary uppercase tracking-wider block mb-2">
            Total Companies
          </span>
          <div className="flex items-center text-2xl sm:text-3xl font-bold text-ink tabular-nums">
            <Building2 className="w-6 h-6 mr-2.5 text-brand-600" />
            {loadingStats ? "—" : stats?.totalCompanies ?? 0}
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-line p-5 shadow-card">
          <span className="text-xs font-semibold text-ink-secondary uppercase tracking-wider block mb-2">
            Registered Users
          </span>
          <div className="flex items-center text-2xl sm:text-3xl font-bold text-ink tabular-nums">
            <Users className="w-6 h-6 mr-2.5 text-accent-600" />
            {loadingStats ? "—" : stats?.totalUsers ?? 0}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex items-center space-x-2 border-b border-line overflow-x-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "reviews"}
          onClick={() => setActiveTab("reviews")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition ${
            activeTab === "reviews"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-ink-secondary hover:text-ink"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Moderation Queue</span>
          {stats?.pendingReviews > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold tabular-nums">
              {stats.pendingReviews}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "companies"}
          onClick={() => setActiveTab("companies")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition ${
            activeTab === "companies"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-ink-secondary hover:text-ink"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Manage Companies</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "users"}
          onClick={() => setActiveTab("users")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-medium text-sm whitespace-nowrap transition ${
            activeTab === "users"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-ink-secondary hover:text-ink"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Management</span>
        </button>
      </div>

      {/* TAB 1: MODERATION QUEUE */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "pending", label: "Pending Review" },
              { id: "approved", label: "Approved" },
              { id: "rejected", label: "Rejected" },
              { id: "all", label: "All" },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setReviewStatus(st.id)}
                className={`px-3.5 py-1.5 rounded-xl text-[13px] font-medium transition min-h-[36px] ${
                  reviewStatus === st.id
                    ? "bg-brand-600 text-white shadow-sm"
                    : "bg-surface border border-line text-ink-secondary hover:bg-slate-50 hover:text-ink"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {reviewsError ? (
            <ErrorState message={reviewsError} onRetry={fetchReviews} />
          ) : loadingReviews ? (
            <LoadingSpinner text="Loading submissions for moderation..." />
          ) : experiences.length > 0 ? (
            <div className="bg-surface rounded-2xl border border-line shadow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-ink-secondary text-xs font-semibold uppercase tracking-wider border-b border-line">
                    <tr>
                      <th className="py-3.5 px-4">Company & Role</th>
                      <th className="py-3.5 px-4">Candidate</th>
                      <th className="py-3.5 px-4">Outcome</th>
                      <th className="py-3.5 px-4">Rounds</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {experiences.map((exp) => (
                      <tr key={exp._id} className="hover:bg-slate-50/70 transition">
                        <td className="py-4 px-4">
                          <div className="font-semibold text-ink">{exp.role}</div>
                          <div className="text-xs text-ink-secondary mt-0.5">
                            {exp.company?.name}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-ink text-xs sm:text-sm">
                            {exp.author?.name || "Unknown"}
                          </div>
                          <div className="text-xs text-ink-muted">
                            {exp.author?.email} {exp.isAnonymous && "• Anonymous on feed"}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <ResultBadge result={exp.result} />
                        </td>
                        <td className="py-4 px-4 text-xs font-medium text-ink-secondary whitespace-nowrap">
                          {exp.rounds?.length || 0} Rounds
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <StatusBadge status={exp.status} />
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center space-x-1.5">
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => setSelectedExperience(exp)}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Inspect</span>
                            </Button>

                            {exp.status !== "approved" && (
                              <Button
                                type="button"
                                variant="success-soft"
                                size="sm"
                                onClick={() => handleApprove(exp._id)}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Approve</span>
                              </Button>
                            )}

                            {exp.status !== "rejected" && (
                              <Button
                                type="button"
                                variant="danger-soft"
                                size="sm"
                                onClick={() => {
                                  setRejectionModal(exp);
                                  setRejectionReason("");
                                }}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={CheckCircle2}
              title={`No submissions in "${reviewStatus}" state`}
              description="The moderation queue is clear for this filter."
            />
          )}
        </div>
      )}

      {/* TAB 2: MANAGE COMPANIES */}
      {activeTab === "companies" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-ink">Company Profiles</h2>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingCompany(null);
                setCompanyForm({
                  name: "",
                  logo: "",
                  type: "product",
                  description: "",
                  website: "",
                  location: "",
                });
                setShowCompanyModal(true);
              }}
            >
              <Plus className="w-4 h-4" />
              <span>Add Company</span>
            </Button>
          </div>

          {companiesError ? (
            <ErrorState message={companiesError} onRetry={fetchCompanies} />
          ) : loadingCompanies ? (
            <LoadingSpinner text="Loading companies..." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {companies.map((c) => (
                <div
                  key={c._id}
                  className="bg-surface rounded-2xl border border-line p-5 shadow-card flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center space-x-3 min-w-0">
                        <CompanyLogo src={c.logo} name={c.name} size="sm" />
                        <div className="min-w-0">
                          <h3 className="font-semibold text-ink text-base truncate">
                            {c.name}
                          </h3>
                          <p className="text-xs text-ink-muted truncate">/{c.slug}</p>
                        </div>
                      </div>
                      <CompanyTypeBadge type={c.type} />
                    </div>
                    {c.description && (
                      <p className="text-[13px] text-ink-secondary line-clamp-2 mb-4 leading-relaxed">
                        {c.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-medium text-ink-secondary">
                      {c.experienceCount || 0} reviews
                    </span>
                    <div className="flex items-center space-x-1">
                      <button
                        type="button"
                        aria-label={`Edit ${c.name}`}
                        onClick={() => {
                          setEditingCompany(c);
                          setCompanyForm({
                            name: c.name,
                            logo: c.logo || "",
                            type: c.type || "product",
                            description: c.description || "",
                            website: c.website || "",
                            location: c.location || "",
                          });
                          setShowCompanyModal(true);
                        }}
                        className="p-2 text-ink-secondary hover:text-brand-600 hover:bg-slate-100 rounded-lg transition"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${c.name}`}
                        onClick={() => handleDeleteCompany(c._id)}
                        className="p-2 text-ink-secondary hover:text-semantic-error hover:bg-rose-50 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: USER MANAGEMENT */}
      {activeTab === "users" && (
        <div className="bg-surface rounded-2xl border border-line shadow-card overflow-hidden">
          {usersError ? (
            <div className="p-6">
              <ErrorState message={usersError} onRetry={fetchUsers} />
            </div>
          ) : loadingUsers ? (
            <LoadingSpinner text="Loading users..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-ink-secondary text-xs font-semibold uppercase tracking-wider border-b border-line">
                  <tr>
                    <th className="py-3.5 px-4">User</th>
                    <th className="py-3.5 px-4">Branch & Grad Year</th>
                    <th className="py-3.5 px-4">Submissions</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 px-4">
                        <div className="font-semibold text-ink">{u.name}</div>
                        <div className="text-xs text-ink-secondary">{u.email}</div>
                      </td>
                      <td className="py-4 px-4 text-xs text-ink-secondary">
                        {u.branch || "General"}{" "}
                        {u.graduationYear ? `(${u.graduationYear})` : ""}
                      </td>
                      <td className="py-4 px-4 text-xs font-semibold text-ink tabular-nums">
                        {u.experienceCount || 0}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full font-medium capitalize text-xs border ${
                            u.role === "admin"
                              ? "bg-accent-50 text-accent-700 border-accent-100"
                              : "bg-slate-100 text-ink-secondary border-line"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleToggleUserRole(u._id, u.role)}
                        >
                          Make {u.role === "admin" ? "Student" : "Admin"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* INSPECT SUBMISSION MODAL */}
      <Modal
        isOpen={!!selectedExperience}
        onClose={() => setSelectedExperience(null)}
        size="2xl"
        title={
          selectedExperience
            ? `${selectedExperience.role} at ${selectedExperience.company?.name || ""}`
            : ""
        }
        subtitle={
          selectedExperience
            ? `Candidate: ${selectedExperience.author?.name || "Unknown"} (${
                selectedExperience.author?.email || ""
              })`
            : ""
        }
        footer={
          selectedExperience && (
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSelectedExperience(null)}
              >
                Close
              </Button>
              <Button
                type="button"
                variant="danger-soft"
                size="sm"
                onClick={() => {
                  const target = selectedExperience;
                  setSelectedExperience(null);
                  setRejectionModal(target);
                  setRejectionReason("");
                }}
              >
                Reject with Feedback
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => handleApprove(selectedExperience._id)}
              >
                Approve & Publish
              </Button>
            </>
          )
        }
      >
        {selectedExperience && (
          <div className="space-y-5">
            {selectedExperience.tips && (
              <div className="p-4 bg-amber-50/80 rounded-xl border border-amber-200/80 text-sm text-amber-950">
                <p className="font-semibold mb-1 text-xs uppercase tracking-wider text-amber-800">
                  Candidate Tips
                </p>
                <p className="leading-relaxed">{selectedExperience.tips}</p>
              </div>
            )}

            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-ink">
                Interview Rounds ({selectedExperience.rounds?.length || 0})
              </h4>
              {selectedExperience.rounds?.map((r, i) => (
                <div
                  key={i}
                  className="p-4 bg-slate-50 rounded-xl border border-line text-sm space-y-2"
                >
                  <div className="flex flex-wrap justify-between gap-2 font-semibold text-ink">
                    <span className="capitalize">
                      Round {i + 1}: {r.type}
                    </span>
                    <span className="text-xs text-ink-secondary font-medium">
                      {r.duration} mins • Difficulty: {r.difficulty}/5
                    </span>
                  </div>
                  {r.description && (
                    <p className="text-ink-secondary text-[13px] leading-relaxed">
                      {r.description}
                    </p>
                  )}
                  {r.questions?.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 text-[13px] text-ink pt-1">
                      {r.questions.map((q, qI) => (
                        <li key={qI}>{q}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* REJECTION REASON MODAL */}
      <Modal
        isOpen={!!rejectionModal}
        onClose={() => setRejectionModal(null)}
        size="md"
        title="Reject Submission"
        subtitle="Provide clear feedback so the student can revise and resubmit."
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setRejectionModal(null)}
            >
              Cancel
            </Button>
            <Button type="button" variant="danger" size="sm" onClick={handleReject}>
              Confirm Rejection
            </Button>
          </>
        }
      >
        <FormField label="Reason for Rejection" htmlFor="reject-reason" required>
          <Textarea
            id="reject-reason"
            rows={4}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="e.g. Please include specific technical questions asked during Round 2..."
          />
        </FormField>
      </Modal>

      {/* ADD / EDIT COMPANY MODAL */}
      <Modal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        size="lg"
        title={editingCompany ? "Edit Company" : "Add New Company"}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowCompanyModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit" form="company-modal-form" variant="primary" size="sm">
              Save Company
            </Button>
          </>
        }
      >
        <form id="company-modal-form" onSubmit={handleSaveCompany} className="space-y-4">
          <FormField label="Company Name" htmlFor="comp-name" required>
            <Input
              id="comp-name"
              type="text"
              value={companyForm.name}
              onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
              placeholder="e.g. Atlassian"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Company Type" htmlFor="comp-type">
              <Select
                id="comp-type"
                value={companyForm.type}
                onChange={(e) => setCompanyForm({ ...companyForm, type: e.target.value })}
              >
                <option value="product">Product</option>
                <option value="service">Service</option>
                <option value="startup">Startup</option>
                <option value="non-tech">Non-tech</option>
                <option value="other">Other</option>
              </Select>
            </FormField>

            <FormField label="Location(s)" htmlFor="comp-location">
              <Input
                id="comp-location"
                type="text"
                value={companyForm.location}
                onChange={(e) =>
                  setCompanyForm({ ...companyForm, location: e.target.value })
                }
                placeholder="Bengaluru, Remote"
              />
            </FormField>
          </div>

          <FormField label="Logo SVG / PNG URL" htmlFor="comp-logo">
            <Input
              id="comp-logo"
              type="url"
              value={companyForm.logo}
              onChange={(e) => setCompanyForm({ ...companyForm, logo: e.target.value })}
              placeholder="https://..."
            />
          </FormField>

          <FormField label="Careers Website" htmlFor="comp-website">
            <Input
              id="comp-website"
              type="url"
              value={companyForm.website}
              onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
              placeholder="https://company.com/careers"
            />
          </FormField>

          <FormField label="Description" htmlFor="comp-desc">
            <Textarea
              id="comp-desc"
              rows={3}
              value={companyForm.description}
              onChange={(e) =>
                setCompanyForm({ ...companyForm, description: e.target.value })
              }
              placeholder="Brief overview of company domain..."
            />
          </FormField>
        </form>
      </Modal>
    </div>
  );
};
