import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  X,
} from "lucide-react";
import api from "../api/client";
import { ExperienceCard } from "../components/experience/ExperienceCard";
import { CardSkeleton } from "../components/common/LoadingSpinner";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { Button } from "../components/common/Button";
import { Select } from "../components/common/FormControls";

export const ExperiencesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [experiences, setExperiences] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1, limit: 9 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // URL-synced filters
  const search = searchParams.get("search") || "";
  const selectedCompany = searchParams.get("company") || "";
  const role = searchParams.get("role") || "";
  const offerType = searchParams.get("offerType") || "";
  const interviewType = searchParams.get("interviewType") || "";
  const result = searchParams.get("result") || "";
  const difficulty = searchParams.get("difficulty") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = parseInt(searchParams.get("page") || "1", 10);

  // Controlled search & role inputs synced with URL params
  const [searchInput, setSearchInput] = useState(search);
  const [roleInput, setRoleInput] = useState(role);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    setRoleInput(role);
  }, [role]);

  // Debounce searchInput -> ?search=
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (trimmed) {
        next.set("search", trimmed);
      } else {
        next.delete("search");
      }
      next.set("page", "1");
      setSearchParams(next);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, search, searchParams, setSearchParams]);

  // Debounce roleInput -> ?role=
  useEffect(() => {
    const trimmed = roleInput.trim();
    if (trimmed === role) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (trimmed) {
        next.set("role", trimmed);
      } else {
        next.delete("role");
      }
      next.set("page", "1");
      setSearchParams(next);
    }, 300);
    return () => clearTimeout(timer);
  }, [roleInput, role, searchParams, setSearchParams]);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get("/companies");
        setCompanies(res.data || []);
      } catch (err) {
        console.error("Error fetching companies:", err);
      }
    };
    fetchCompanies();
  }, []);

  const fetchExperiences = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.set("search", search);
      if (selectedCompany) queryParams.set("company", selectedCompany);
      if (role) queryParams.set("role", role);
      if (offerType) queryParams.set("offerType", offerType);
      if (interviewType) queryParams.set("interviewType", interviewType);
      if (result) queryParams.set("result", result);
      if (difficulty) queryParams.set("difficulty", difficulty);
      if (sort) queryParams.set("sort", sort);
      queryParams.set("page", page.toString());
      queryParams.set("limit", "9");

      const res = await api.get(`/experiences?${queryParams.toString()}`);
      setExperiences(res.data.experiences || []);
      setPagination(res.data.pagination || { total: 0, pages: 1, page: 1, limit: 9 });
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load interview experiences."
      );
    } finally {
      setLoading(false);
    }
  }, [search, selectedCompany, role, offerType, interviewType, result, difficulty, sort, page]);

  useEffect(() => {
    fetchExperiences();
  }, [fetchExperiences]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.set("page", "1");
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam("search", searchInput.trim());
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setRoleInput("");
    setSearchParams(new URLSearchParams());
  };

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", newPage.toString());
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeFilterCount = [
    search,
    selectedCompany,
    role,
    offerType,
    interviewType,
    result,
    difficulty,
  ].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-line gap-4 mb-8">
        <div>
          <h1 className="text-[26px] sm:text-[32px] font-bold text-ink tracking-tight">
            Interview Experiences
          </h1>
          <p className="text-ink-secondary text-sm mt-1">
            Filter real interview rounds, questions, and outcomes across companies
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="md"
          onClick={() => setMobileFilterOpen((prev) => !prev)}
          className="lg:hidden self-start sm:self-auto"
        >
          <Filter className="w-4 h-4 text-ink-secondary" />
          <span>
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
          </span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-1 lg:sticky lg:top-24 ${
            mobileFilterOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="bg-surface rounded-2xl border border-line p-5 sm:p-6 shadow-card space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2 text-ink font-semibold text-sm">
                <SlidersHorizontal className="w-4 h-4 text-brand-600" />
                <span>Filters</span>
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center space-x-1 text-xs font-medium text-brand-600 hover:text-brand-700 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset all</span>
                </button>
              )}
            </div>

            {/* Company Filter */}
            <div>
              <label
                htmlFor="filter-company"
                className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2"
              >
                Company
              </label>
              <Select
                id="filter-company"
                value={selectedCompany}
                onChange={(e) => updateParam("company", e.target.value)}
              >
                <option value="">All Companies</option>
                {companies.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>

            {/* Job Role Filter */}
            <div>
              <label
                htmlFor="filter-role"
                className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2"
              >
                Job Role
              </label>
              <div className="relative">
                <input
                  id="filter-role"
                  type="text"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  placeholder="e.g. SDE, Frontend, Analyst"
                  className="w-full px-3.5 py-2 pr-8 min-h-[40px] bg-surface border border-line rounded-xl text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 transition"
                />
                {roleInput && (
                  <button
                    type="button"
                    aria-label="Clear role filter"
                    onClick={() => {
                      setRoleInput("");
                      if (role) updateParam("role", "");
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Interview Type (On-campus / Off-campus) */}
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                Interview Type
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "on-campus", label: "On-campus" },
                  { id: "off-campus", label: "Off-campus" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      updateParam(
                        "interviewType",
                        interviewType === item.id ? "" : item.id
                      )
                    }
                    className={`py-2 px-3 text-xs font-medium rounded-xl border transition min-h-[38px] ${
                      interviewType === item.id
                        ? "bg-brand-50 border-brand-600 text-brand-700"
                        : "bg-surface border-line text-ink-secondary hover:bg-slate-50 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Offer Type */}
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                Role Type
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "intern", label: "Internship" },
                  { id: "fulltime", label: "Full-Time" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      updateParam("offerType", offerType === item.id ? "" : item.id)
                    }
                    className={`py-2 px-3 text-xs font-medium rounded-xl border transition min-h-[38px] ${
                      offerType === item.id
                        ? "bg-brand-50 border-brand-600 text-brand-700"
                        : "bg-surface border-line text-ink-secondary hover:bg-slate-50 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Outcome / Result */}
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                Outcome
              </span>
              <div className="space-y-1.5">
                {[
                  { id: "selected", label: "Selected / Offered" },
                  { id: "rejected", label: "Rejected" },
                  { id: "waiting", label: "Decision Pending" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateParam("result", result === item.id ? "" : item.id)}
                    className={`w-full text-left py-2 px-3 text-[13px] font-medium rounded-xl border transition min-h-[38px] ${
                      result === item.id
                        ? "bg-brand-50 border-brand-600 text-brand-700"
                        : "bg-surface border-line text-ink-secondary hover:bg-slate-50 hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Level */}
            <div>
              <label
                htmlFor="filter-difficulty"
                className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2"
              >
                Difficulty Level
              </label>
              <Select
                id="filter-difficulty"
                value={difficulty}
                onChange={(e) => updateParam("difficulty", e.target.value)}
              >
                <option value="">Any Difficulty</option>
                <option value="1">1 Star — Very Easy</option>
                <option value="2">2 Stars — Easy</option>
                <option value="3">3 Stars — Moderate</option>
                <option value="4">4 Stars — Hard</option>
                <option value="5">5 Stars — Very Hard</option>
              </Select>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-3 space-y-6">
          {/* Search & Sort Toolbar */}
          <div className="bg-surface rounded-2xl border border-line p-4 shadow-card flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:max-w-sm flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  aria-label="Search roles, questions, or keywords"
                  placeholder="Search roles, questions, keywords..."
                  className="w-full pl-10 pr-8 py-2 min-h-[40px] bg-surface border border-line rounded-xl text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 transition"
                />
                {searchInput && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchInput("");
                      if (search) updateParam("search", "");
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <Button type="submit" variant="soft" size="sm" className="min-h-[40px]">
                Search
              </Button>
            </form>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              <span className="text-xs text-ink-secondary font-medium">
                {!loading && `${pagination.total} ${pagination.total === 1 ? "result" : "results"}`}
              </span>
              <div className="flex items-center space-x-2">
                <label
                  htmlFor="sort-experiences"
                  className="text-xs text-ink-secondary font-semibold uppercase tracking-wider"
                >
                  Sort:
                </label>
                <select
                  id="sort-experiences"
                  value={sort}
                  onChange={(e) => updateParam("sort", e.target.value)}
                  className="px-3 py-2 min-h-[38px] bg-surface border border-line rounded-xl text-[13px] font-medium text-ink focus:outline-none focus:border-brand-600 cursor-pointer"
                >
                  <option value="newest">Most Recent</option>
                  <option value="upvotes">Most Upvoted</option>
                  <option value="difficulty-desc">Hardest First</option>
                  <option value="difficulty-asc">Easiest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Grid */}
          {error ? (
            <ErrorState message={error} onRetry={fetchExperiences} />
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : experiences.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {experiences.map((exp) => (
                <ExperienceCard key={exp._id} experience={exp} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Briefcase}
              title="No interview experiences match your criteria"
              description="Try clearing some filters or searching for another company or role."
              actionLabel="Reset All Filters"
              onAction={handleResetFilters}
            />
          )}

          {/* Pagination */}
          {!error && pagination.pages > 1 && (
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-line">
              <p className="text-[13px] text-ink-secondary">
                Page <span className="font-semibold text-ink">{pagination.page}</span> of{" "}
                <span className="font-semibold text-ink">{pagination.pages}</span> (
                {pagination.total} total)
              </p>

              <div className="flex items-center space-x-1.5 flex-wrap justify-center">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={pagination.page <= 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className="p-2 min-w-[36px] min-h-[36px] border border-line bg-surface rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-ink-secondary transition flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: pagination.pages }).map((_, i) => {
                  const p = i + 1;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePageChange(p)}
                      aria-current={pagination.page === p ? "page" : undefined}
                      className={`min-w-[36px] min-h-[36px] px-2.5 rounded-xl text-[13px] font-medium transition ${
                        pagination.page === p
                          ? "bg-brand-600 text-white shadow-sm"
                          : "bg-surface border border-line text-ink-secondary hover:bg-slate-50 hover:text-ink"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}

                <button
                  type="button"
                  aria-label="Next page"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className="p-2 min-w-[36px] min-h-[36px] border border-line bg-surface rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-ink-secondary transition flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
