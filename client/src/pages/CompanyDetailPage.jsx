import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Building2,
  ExternalLink,
  MapPin,
  ArrowLeft,
  PlusCircle,
  Award,
  Layers,
  Percent,
} from "lucide-react";
import api from "../api/client";
import { CompanyTypeBadge } from "../components/common/Badge";
import { ExperienceCard } from "../components/experience/ExperienceCard";
import { DifficultyStars } from "../components/common/DifficultyStars";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { EmptyState } from "../components/common/EmptyState";

export const CompanyDetailPage = () => {
  const { slug } = useParams();
  const [company, setCompany] = useState(null);
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        const [compRes, expRes] = await Promise.all([
          api.get(`/companies/${slug}`),
          api.get(`/experiences?company=${slug}`),
        ]);
        setCompany(compRes.data);
        setExperiences(expRes.data.experiences || []);
      } catch (err) {
        console.error("Company detail error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyData();
  }, [slug]);

  if (loading) {
    return <LoadingSpinner fullPage text="Loading company profile..." />;
  }

  if (!company) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Company not found</h2>
        <Link
          to="/companies"
          className="inline-flex items-center px-4 py-2 bg-brand-600 text-white rounded-lg font-semibold"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Companies
        </Link>
      </div>
    );
  }

  const stats = company.stats || {
    totalExperiences: experiences.length,
    avgDifficulty: 0,
    acceptanceRate: 0,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/companies"
          className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-brand-600 transition"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to all companies
        </Link>
      </div>

      {/* Company Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div className="flex items-center space-x-5">
            {company.logo ? (
              <img
                src={company.logo}
                alt={company.name}
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain p-2 bg-slate-50 rounded-2xl border border-slate-200 flex-shrink-0"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 flex-shrink-0">
                <Building2 className="w-8 h-8" />
              </div>
            )}
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {company.name}
                </h1>
                <CompanyTypeBadge type={company.type} />
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
                {company.location && (
                  <span className="flex items-center">
                    <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    {company.location}
                  </span>
                )}
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center text-brand-600 hover:underline font-semibold"
                  >
                    <span>Website</span>
                    <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <Link
            to={`/experiences/new?company=${company._id}`}
            className="inline-flex items-center justify-center px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm rounded-xl shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Share Interview at {company.name}
          </Link>
        </div>

        {company.description && (
          <p className="mt-6 text-sm text-slate-600 max-w-3xl leading-relaxed">
            {company.description}
          </p>
        )}

        {/* Aggregated Company Placement Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Interview Debriefs
            </span>
            <div className="flex items-center text-xl font-extrabold text-slate-900">
              <Layers className="w-5 h-5 mr-2 text-brand-600" />
              {stats.totalExperiences} Total
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Average Difficulty
            </span>
            <div className="flex items-center space-x-2 mt-1">
              <DifficultyStars difficulty={stats.avgDifficulty || 3} size="sm" />
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Offer Acceptance Rate
            </span>
            <div className="flex items-center text-xl font-extrabold text-slate-900">
              <Percent className="w-5 h-5 mr-2 text-emerald-600" />
              {stats.acceptanceRate}% Selected
            </div>
          </div>
        </div>
      </div>

      {/* Company Specific Experiences List */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Interview Experiences at {company.name}
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            Round-by-round candidate reports from past recruitment drives
          </p>
        </div>

        {experiences.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {experiences.map((exp) => (
              <ExperienceCard key={exp._id} experience={exp} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Building2}
            title={`No experiences yet for ${company.name}`}
            description="Have you interviewed here? Be the very first to share your experience!"
            actionLabel="Share Experience"
            actionLink={`/experiences/new?company=${company._id}`}
          />
        )}
      </div>
    </div>
  );
};
