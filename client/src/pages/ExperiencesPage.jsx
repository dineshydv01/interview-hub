import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  SlidersHorizontal,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Briefcase,
} from "lucide-react";
import api from "../api/client";
import { ExperienceCard } from "../components/experience/ExperienceCard";
import { CardSkeleton } from "../components/common/LoadingSpinner";
import { EmptyState } from "../components/common/EmptyState";

export const ExperiencesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [experiences, setExperiences] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1, limit: 9 });
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filter state synced with URL search params
  const search = searchParams.get("search") || "";
  const selectedCompany = searchParams.get("company") || "";
  const offerType = searchParams.get("offerType") || "";
  const result = searchParams.get("result") || "";
  const difficulty = searchParams.get("difficulty") || "";
  const sort = searchParams.get("sort") || "newest";
  const page = parseInt(searchParams.get("page") || "1", 10);

  // Fetch companies for dropdown filter once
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

  // Fetch experiences whenever URL params change
  useEffect(() => {
    const fetchExperiences = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (search) queryParams.set("search", search);
        if (selectedCompany) queryParams.set("company", selectedCompany);
        if (offerType) queryParams.set("offerType", offerType);
        if (result) queryParams.set("result", result);
        if (difficulty) queryParams.set("difficulty", difficulty);
        if (sort) queryParams.set("sort", sort);
        queryParams.set("page", page.toString());
        queryParams.set("limit", "9");

        const res = await api.get(`/experiences?${queryParams.toString()}`);
        setExperiences(res.data.experiences || []);
        setPagination(res.data.pagination || { total: 0, pages: 1, page: 1, limit: 9 });
      } catch (err) {
        console.error("Error fetching experiences:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchExperiences();
  }, [search, selectedCompany, offerType, result, difficulty, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.set("page", "1"); // Reset to page 1 on filter change
    setSearchParams(next);
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", newPage.toString());
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasActiveFilters = search || selectedCompany || offerType || result || difficulty;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Interview Experiences
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Real interview debriefs, question lists, and difficulty ratings from candidate peers
          </p>
        </div>

        {/* Mobile Filter Toggle */}
        <button
          onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
          className="md:hidden inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 shadow-sm"
        >
          <Filter className="w-4 h-4 text-slate-500" />
          <span>Filters {hasActiveFilters && "•"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Filter Sidebar (Desktop & Mobile) */}
        <aside
          className={`md:col-span-1 space-y-6 ${
            mobileFilterOpen ? "block" : "hidden md:block"
          }`}
        >
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2 text-slate-900 font-bold text-sm">
                <SlidersHorizontal className="w-4 h-4 text-brand-600" />
                <span>Filter Experiences</span>
              </div>
              {hasActiveFilters && (
                <button
                  onClick={handleResetFilters}
                  className="flex items-center space-x-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Company Filter */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Company
              </label>
              <select
                value={selectedCompany}
                onChange={(e) => updateParam("company", e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white transition"
              >
                <option value="">All Companies</option>
                {companies.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Offer Type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Role Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["intern", "fulltime"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => updateParam("offerType", offerType === type ? "" : type)}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition ${
                      offerType === type
                        ? "bg-brand-50 border-brand-500 text-brand-700 shadow-sm"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {type === "intern" ? "Internship" : "Full-Time"}
                  </button>
                ))}
              </div>
            </div>

            {/* Outcome / Result */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Outcome
              </label>
              <div className="space-y-1.5">
                {[
                  { id: "selected", label: "Selected / Offered" },
                  { id: "rejected", label: "Rejected" },
                  { id: "waiting", label: "Pending Decision" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateParam("result", result === item.id ? "" : item.id)}
                    className={`w-full text-left py-2 px-3 text-xs font-semibold rounded-xl border transition ${
                      result === item.id
                        ? "bg-brand-50 border-brand-500 text-brand-700"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Rating */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => updateParam("difficulty", e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white transition"
              >
                <option value="">Any Difficulty</option>
                <option value="1">1 Star - Very Easy</option>
                <option value="2">2 Stars - Easy</option>
                <option value="3">3 Stars - Moderate</option>
                <option value="4">4 Stars - Hard</option>
                <option value="5">5 Stars - Very Hard</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Main Feed Content */}
        <section className="md:col-span-3 space-y-6">
          {/* Search bar & Sorting bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                defaultValue={search}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    updateParam("search", e.target.value.trim());
                  }
                }}
                onBlur={(e) => updateParam("search", e.target.value.trim())}
                placeholder="Search roles, questions, keywords..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 focus:bg-white transition"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
              <span className="text-xs text-slate-400 font-semibold uppercase">Sort:</span>
              <select
                value={sort}
                onChange={(e) => updateParam("sort", e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-brand-500 transition"
              >
                <option value="newest">Most Recent</option>
                <option value="upvotes">Most Upvoted</option>
                <option value="difficulty-desc">Hardest First</option>
                <option value="difficulty-asc">Easiest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          {/* Cards Grid / Empty / Loading */}
          {loading ? (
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

          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div className="pt-8 flex items-center justify-between border-t border-slate-200">
              <p className="text-xs text-slate-500 font-medium">
                Showing page <span className="font-bold text-slate-700">{pagination.page}</span> of{" "}
                <span className="font-bold text-slate-700">{pagination.pages}</span> (
                {pagination.total} total reviews)
              </p>

              <div className="flex items-center space-x-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className="p-2 border border-slate-200 rounded-xl hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center space-x-1 text-sm font-semibold">
                  {Array.from({ length: pagination.pages }).map((_, i) => {
                    const p = i + 1;
                    return (
                      <button
                        key={p}
                        onClick={() => handlePageChange(p)}
                        className={`w-8 h-8 rounded-xl transition ${
                          pagination.page === p
                            ? "bg-brand-600 text-white font-bold shadow-sm"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>

                <button
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className="p-2 border border-slate-200 rounded-xl hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 transition"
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
