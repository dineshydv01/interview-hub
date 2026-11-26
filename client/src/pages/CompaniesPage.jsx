import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Building2, ExternalLink, MapPin, Layers } from "lucide-react";
import api from "../api/client";
import { CompanyTypeBadge } from "../components/common/Badge";
import { CardSkeleton } from "../components/common/LoadingSpinner";
import { EmptyState } from "../components/common/EmptyState";

export const CompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (search) queryParams.set("search", search);
        if (type) queryParams.set("type", type);

        const res = await api.get(`/companies?${queryParams.toString()}`);
        setCompanies(res.data || []);
      } catch (err) {
        console.error("Error fetching companies:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, [search, type]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Companies Directory
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Browse top product companies, IT services, and high-growth startups
          </p>
        </div>

        {/* Search & Type filter */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies..."
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 shadow-sm"
            />
          </div>

          <div className="flex items-center space-x-1 bg-white p-1 rounded-xl border border-slate-200 shadow-sm w-full sm:w-auto">
            {[
              { id: "", label: "All" },
              { id: "product", label: "Product" },
              { id: "startup", label: "Startup" },
              { id: "service", label: "Service" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setType(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                  type === tab.id
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of companies */}
      {loading ? (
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
              className="bg-white rounded-2xl border border-slate-200 hover:border-brand-300 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {comp.logo ? (
                      <img
                        src={comp.logo}
                        alt={comp.name}
                        className="w-12 h-12 object-contain p-1.5 bg-slate-50 rounded-xl border border-slate-100 group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                        <Building2 className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition">
                        {comp.name}
                      </h3>
                      {comp.location && (
                        <p className="text-xs text-slate-400 flex items-center mt-0.5">
                          <MapPin className="w-3 h-3 mr-1 text-slate-400" />
                          <span className="truncate max-w-[150px]">{comp.location}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <CompanyTypeBadge type={comp.type} />
                </div>

                {comp.description && (
                  <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
                    {comp.description}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600">
                <span className="flex items-center text-brand-600 bg-brand-50 px-2.5 py-1 rounded-lg">
                  <Layers className="w-3.5 h-3.5 mr-1" />
                  {comp.experienceCount || 0} Experiences
                </span>

                <span className="text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-transform flex items-center">
                  <span>Explore</span>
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
