import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Layers,
  Building2,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Plus,
  Trash2,
  Edit,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import api from "../api/client";
import { StatusBadge, ResultBadge, CompanyTypeBadge } from "../components/common/Badge";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { Toast } from "../components/common/Toast";
import { EmptyState } from "../components/common/EmptyState";

export const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState("reviews"); // "reviews" | "companies" | "users"
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Reviews Tab state
  const [reviewStatus, setReviewStatus] = useState("pending");
  const [experiences, setExperiences] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [selectedExperience, setSelectedExperience] = useState(null);
  const [rejectionModal, setRejectionModal] = useState(null); // experience object
  const [rejectionReason, setRejectionReason] = useState("");

  // Companies Tab state
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);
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

  // Users Tab state
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [toast, setToast] = useState({ message: "", type: "success" });

  const fetchStats = async () => {
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchReviews = async () => {
    setLoadingReviews(true);
    try {
      const res = await api.get(`/admin/experiences?status=${reviewStatus}&limit=30`);
      setExperiences(res.data.experiences || []);
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setLoadingReviews(false);
    }
  };

  const fetchCompanies = async () => {
    setLoadingCompanies(true);
    try {
      const res = await api.get("/companies");
      setCompanies(res.data || []);
    } catch (err) {
      console.error("Error fetching companies:", err);
    } finally {
      setLoadingCompanies(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === "reviews") fetchReviews();
    if (activeTab === "companies") fetchCompanies();
    if (activeTab === "users") fetchUsers();
  }, [activeTab, reviewStatus]);

  // Review Actions
  const handleApprove = async (expId) => {
    try {
      await api.put(`/admin/experiences/${expId}/status`, { status: "approved" });
      setToast({ message: "Experience approved and published successfully!", type: "success" });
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
      setToast({ message: "Experience marked as rejected with feedback.", type: "info" });
      setRejectionModal(null);
      setRejectionReason("");
      fetchReviews();
      fetchStats();
      if (selectedExperience?._id === rejectionModal._id) setSelectedExperience(null);
    } catch (err) {
      setToast({ message: err.response?.data?.message || "Failed to reject", type: "error" });
    }
  };

  // Company Actions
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
      setCompanyForm({ name: "", logo: "", type: "product", description: "", website: "", location: "" });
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
      setToast({ message: err.response?.data?.message || "Failed to delete company", type: "error" });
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Administrator Moderation Portal
            </h1>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            Review submitted student experiences, manage company profiles, and oversee user roles
          </p>
        </div>
      </div>

      {/* Stat Cards Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <span className="text-xs font-bold text-amber-700 uppercase tracking-wider block mb-1">
            Pending Reviews
          </span>
          <div className="flex items-center text-3xl font-black text-amber-600">
            <Clock className="w-6 h-6 mr-2 text-amber-500" />
            {stats?.pendingReviews || 0}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block mb-1">
            Approved & Live
          </span>
          <div className="flex items-center text-3xl font-black text-emerald-600">
            <CheckCircle2 className="w-6 h-6 mr-2 text-emerald-500" />
            {stats?.approvedReviews || 0}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Total Companies
          </span>
          <div className="flex items-center text-3xl font-black text-slate-900">
            <Building2 className="w-6 h-6 mr-2 text-brand-600" />
            {stats?.totalCompanies || 0}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Registered Users
          </span>
          <div className="flex items-center text-3xl font-black text-slate-900">
            <Users className="w-6 h-6 mr-2 text-indigo-600" />
            {stats?.totalUsers || 0}
          </div>
        </div>
      </div>

      {/* Admin Tab Switcher */}
      <div className="flex items-center space-x-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("reviews")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-bold text-sm transition ${
            activeTab === "reviews"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Moderation Review Queue</span>
          {stats?.pendingReviews > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
              {stats.pendingReviews}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("companies")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-bold text-sm transition ${
            activeTab === "companies"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Manage Companies</span>
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center space-x-2 py-3 px-4 border-b-2 font-bold text-sm transition ${
            activeTab === "users"
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Management</span>
        </button>
      </div>

      {/* TAB 1: MODERATION REVIEW QUEUE */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          {/* Status Filter Pills */}
          <div className="flex items-center space-x-2">
            {[
              { id: "pending", label: "Pending Review" },
              { id: "approved", label: "Approved" },
              { id: "rejected", label: "Rejected" },
              { id: "all", label: "All" },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setReviewStatus(st.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                  reviewStatus === st.id
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {loadingReviews ? (
            <LoadingSpinner text="Loading submissions for moderation..." />
          ) : experiences.length > 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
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
                          <div className="font-bold text-slate-900 text-sm">{exp.role}</div>
                          <div className="text-slate-500 font-medium">{exp.company?.name}</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-bold text-slate-800">
                            {exp.author?.name || "Unknown"}
                          </div>
                          <div className="text-slate-400">
                            {exp.author?.email} {exp.isAnonymous && "(Anonymous on feed)"}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <ResultBadge result={exp.result} />
                        </td>
                        <td className="py-4 px-4 font-semibold text-slate-600">
                          {exp.rounds?.length || 0} Rounds
                        </td>
                        <td className="py-4 px-4">
                          <StatusBadge status={exp.status} />
                        </td>
                        <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => setSelectedExperience(exp)}
                            className="inline-flex items-center px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition"
                            title="Inspect complete submission"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" />
                            <span>Inspect</span>
                          </button>

                          {exp.status !== "approved" && (
                            <button
                              onClick={() => handleApprove(exp._id)}
                              className="inline-flex items-center px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg transition"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                              <span>Approve</span>
                            </button>
                          )}

                          {exp.status !== "rejected" && (
                            <button
                              onClick={() => {
                                setRejectionModal(exp);
                                setRejectionReason("");
                              }}
                              className="inline-flex items-center px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg transition"
                            >
                              <XCircle className="w-3.5 h-3.5 mr-1" />
                              <span>Reject</span>
                            </button>
                          )}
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
              title={`No submissions currently in ${reviewStatus} state`}
              description="Great job! The moderation queue is clean."
            />
          )}
        </div>
      )}

      {/* TAB 2: COMPANY MANAGEMENT */}
      {activeTab === "companies" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">Company Profiles</h2>
            <button
              onClick={() => {
                setEditingCompany(null);
                setCompanyForm({ name: "", logo: "", type: "product", description: "", website: "", location: "" });
                setShowCompanyModal(true);
              }}
              className="inline-flex items-center space-x-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Company</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {companies.map((c) => (
              <div
                key={c._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      {c.logo ? (
                        <img
                          src={c.logo}
                          alt={c.name}
                          className="w-10 h-10 object-contain p-1 bg-slate-50 rounded-xl border border-slate-100"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                          <Building2 className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{c.name}</h3>
                        <p className="text-xs text-slate-400">slug: {c.slug}</p>
                      </div>
                    </div>
                    <CompanyTypeBadge type={c.type} />
                  </div>
                  {c.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">{c.description}</p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-600">
                    {c.experienceCount || 0} reviews
                  </span>
                  <div className="flex items-center space-x-2">
                    <button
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
                      className="p-1.5 text-slate-500 hover:text-brand-600 hover:bg-slate-100 rounded-lg"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteCompany(c._id)}
                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: USER ROLES */}
      {activeTab === "users" && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {loadingUsers ? (
            <LoadingSpinner text="Loading users..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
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
                      <td className="py-4 px-4 font-bold text-slate-900">
                        {u.name}
                        <div className="text-slate-400 font-normal">{u.email}</div>
                      </td>
                      <td className="py-4 px-4 text-slate-600">
                        {u.branch || "General"} {u.graduationYear ? `(${u.graduationYear})` : ""}
                      </td>
                      <td className="py-4 px-4 font-bold text-slate-700">
                        {u.experienceCount || 0} Submissions
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] ${
                            u.role === "admin"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={() => handleToggleUserRole(u._id, u.role)}
                          className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs"
                        >
                          Toggle to {u.role === "admin" ? "Student" : "Admin"}
                        </button>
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
      {selectedExperience && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {selectedExperience.role} at {selectedExperience.company?.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Candidate: {selectedExperience.author?.name} ({selectedExperience.author?.email})
                </p>
              </div>
              <button
                onClick={() => setSelectedExperience(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {selectedExperience.tips && (
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900">
                <p className="font-bold mb-1">Candidate Tips:</p>
                <p>{selectedExperience.tips}</p>
              </div>
            )}

            <div className="space-y-4">
              <h4 className="font-bold text-sm text-slate-800">Rounds Detailed:</h4>
              {selectedExperience.rounds?.map((r, i) => (
                <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>Round {i + 1}: {r.type}</span>
                    <span>{r.duration} mins • Difficulty: {r.difficulty}/5</span>
                  </div>
                  {r.description && <p className="text-slate-600">{r.description}</p>}
                  {r.questions?.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 font-mono text-slate-800">
                      {r.questions.map((q, qI) => (
                        <li key={qI}>{q}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
              <button
                onClick={() => setSelectedExperience(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setRejectionModal(selectedExperience);
                  setRejectionReason("");
                }}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl"
              >
                Reject with Feedback
              </button>
              <button
                onClick={() => handleApprove(selectedExperience._id)}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm"
              >
                Approve & Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">
              Reject Submission
            </h3>
            <p className="text-xs text-slate-500">
              Please explain why this submission cannot be approved so the candidate can revise it.
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Please provide specific questions asked in the Technical Round..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-brand-500 font-medium"
            />
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setRejectionModal(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD/EDIT COMPANY MODAL */}
      {showCompanyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <form
            onSubmit={handleSaveCompany}
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">
                {editingCompany ? "Edit Company" : "Add New Company"}
              </h3>
              <button
                type="button"
                onClick={() => setShowCompanyModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                value={companyForm.name}
                onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                placeholder="e.g. Atlassian"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Company Type
                </label>
                <select
                  value={companyForm.type}
                  onChange={(e) => setCompanyForm({ ...companyForm, type: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-brand-500"
                >
                  <option value="product">Product</option>
                  <option value="startup">Startup</option>
                  <option value="service">Service</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Location(s)
                </label>
                <input
                  type="text"
                  value={companyForm.location}
                  onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
                  placeholder="Bengaluru, Remote"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Logo SVG / PNG URL
              </label>
              <input
                type="url"
                value={companyForm.logo}
                onChange={(e) => setCompanyForm({ ...companyForm, logo: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Careers Website
              </label>
              <input
                type="url"
                value={companyForm.website}
                onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
                placeholder="https://company.com/careers"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={companyForm.description}
                onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                placeholder="Brief overview of company business and tech domain..."
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="pt-2 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowCompanyModal(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs rounded-xl shadow-sm"
              >
                Save Company
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
