import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Search, Building2, ExternalLink, MapPin, Layers } from "lucide-react";
import api from "../api/client";
import { CompanyTypeBadge } from "../components/common/Badge";
import { CompanyLogo } from "../components/common/CompanyLogo";
import { CardSkeleton } from "../components/common/LoadingSpinner";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";

export const CompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.set("search", search);
      if (type) queryParams.set("type", type);

      const res = await api.get(`/companies?${queryParams.toString()}`);
      setCompanies(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load companies directory.");
    } finally {
      setLoading(false);
    }
  }, [search, type]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between pb-6 border-b border-line gap-4">
        <div>
          <h1 className="text-[26px] sm:text-[32px] font-bold text-ink tracking-tight">
            Companies Directory
          </h1>
          <p className="text-ink-secondary text-sm mt-1">
            Explore companies by category, location, and interview experiences
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search companies"
              placeholder="Search companies..."
              className="w-full pl-10 pr-4 py-2 min-h-[40px] bg-surface border border-line rounded-xl text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15 shadow-card transition"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter companies by type"
            className="flex items-center space-x-1 bg-surface p-1 rounded-xl border border-line shadow-card overflow-x-auto"
          >
            {[
              { id: "", label: "All" },
              { id: "product", label: "Product" },
              { id: "service", label: "Service" },
              { id: "startup", label: "Startup" },
              { id: "non-tech", label: "Non-tech" },
              { id: "other", label: "Other" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={type === tab.id}
                onClick={() => setType(tab.id)}
                className={`px-3 py-1.5 text-[13px] font-medium rounded-lg transition whitespace-nowrap min-h-[32px] ${
                  type === tab.id
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-ink-secondary hover:bg-slate-100 hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {error ? (
        <ErrorState message={error} onRetry={fetchCompanies} />
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : companies.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((comp) => (
            <Link
              key={comp._id}
              to={`/companies/${comp.slug}`}
              className="bg-surface rounded-2xl border border-line hover:border-brand-300 p-6 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center space-x-3 min-w-0">
                    <CompanyLogo
                      src={comp.logo}
                      name={comp.name}
                      size="md"
                      className="group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0">
                      <h2 className="text-[18px] font-semibold text-ink group-hover:text-brand-600 transition-colors truncate">
                        {comp.name}
                      </h2>
                      {comp.location && (
                        <p className="text-xs text-ink-secondary flex items-center mt-0.5 truncate">
                          <MapPin className="w-3 h-3 mr-1 text-ink-muted flex-shrink-0" />
                          <span className="truncate">{comp.location}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <CompanyTypeBadge type={comp.type} />
                </div>

                {comp.description && (
                  <p className="text-sm text-ink-secondary line-clamp-2 mb-5 leading-relaxed">
                    {comp.description}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[13px] font-medium">
                <span className="inline-flex items-center text-brand-700 bg-brand-50 border border-brand-200/70 px-2.5 py-1 rounded-lg">
                  <Layers className="w-3.5 h-3.5 mr-1.5" />
                  {comp.experienceCount || 0}{" "}
                  {(comp.experienceCount || 0) === 1 ? "Experience" : "Experiences"}
                </span>

                <span className="text-ink-secondary group-hover:text-brand-600 transition-colors inline-flex items-center">
                  <span>View profile</span>
                  <ExternalLink className="w-3.5 h-3.5 ml-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Building2}
          title="No companies match your search"
          description="Try searching for a different company name or clearing the category filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch("");
            setType("");
          }}
        />
      )}
    </div>
  );
};
