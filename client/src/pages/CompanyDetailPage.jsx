import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Building2,
  ExternalLink,
  MapPin,
  ArrowLeft,
  PlusCircle,
  Layers,
  Percent,
} from "lucide-react";
import api from "../api/client";
import { CompanyTypeBadge } from "../components/common/Badge";
import { CompanyLogo } from "../components/common/CompanyLogo";
import { ExperienceCard } from "../components/experience/ExperienceCard";
import { DifficultyStars } from "../components/common/DifficultyStars";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { Button } from "../components/common/Button";

export const CompanyDetailPage = () => {
  const { slug } = useParams();
  const [company, setCompany] = useState(null);
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const fetchCompanyData = useCallback(async () => {
    setLoading(true);
    setFetchError("");
    setNotFound(false);
    try {
      const [compRes, expRes] = await Promise.all([
        api.get(`/companies/${slug}`),
        api.get(`/experiences?company=${slug}`),
      ]);
      setCompany(compRes.data);
      setExperiences(expRes.data.experiences || []);
    } catch (err) {
      if (err.response?.status === 404) {
        setNotFound(true);
      } else {
        setFetchError(err.response?.data?.message || "Failed to load company profile.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchCompanyData();
  }, [fetchCompanyData]);

  if (loading) {
    return <LoadingSpinner fullPage text="Loading company profile..." />;
  }

  if (fetchError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <ErrorState message={fetchError} onRetry={fetchCompanyData} />
      </div>
    );
  }

  if (notFound || !company) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="bg-surface rounded-2xl border border-line p-8 shadow-card">
          <h2 className="text-2xl font-bold text-ink mb-2">Company not found</h2>
          <p className="text-sm text-ink-secondary mb-6">
            The requested company profile does not exist or may have been removed.
          </p>
          <Button to="/companies" variant="primary" size="md">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Companies</span>
          </Button>
        </div>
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
      <div>
        <Link
          to="/companies"
          className="inline-flex items-center text-sm font-medium text-ink-secondary hover:text-brand-600 transition"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to all companies
        </Link>
      </div>

      {/* Company Overview Card */}
      <section className="bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div className="flex items-start sm:items-center space-x-4 sm:space-x-5">
            <CompanyLogo src={company.logo} name={company.name} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[26px] sm:text-[32px] font-bold text-ink tracking-tight leading-tight">
                  {company.name}
                </h1>
                <CompanyTypeBadge type={company.type} />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[13px] text-ink-secondary mt-2">
                {company.location && (
                  <span className="flex items-center">
                    <MapPin className="w-3.5 h-3.5 mr-1.5 text-ink-muted" />
                    {company.location}
                  </span>
                )}
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-brand-600 hover:text-brand-700 hover:underline font-medium"
                  >
                    <span>Careers Website</span>
                    <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <Button
            to={`/experiences/new?company=${company._id}`}
            variant="primary"
            size="md"
            className="self-start md:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Share Interview at {company.name}</span>
          </Button>
        </div>

        {company.description && (
          <p className="mt-6 text-[15px] text-ink-secondary max-w-3xl leading-relaxed">
            {company.description}
          </p>
        )}

        {/* Aggregated Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div className="bg-slate-50 p-4 rounded-xl border border-line">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider block mb-1.5">
              Interview Debriefs
            </span>
            <div className="flex items-center text-xl font-bold text-ink tabular-nums">
              <Layers className="w-5 h-5 mr-2 text-brand-600" />
              {stats.totalExperiences} Total
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-line">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider block mb-1.5">
              Average Difficulty
            </span>
            {stats.avgDifficulty > 0 ? (
              <div className="pt-0.5">
                <DifficultyStars difficulty={stats.avgDifficulty} size="sm" />
              </div>
            ) : (
              <span className="text-sm font-medium text-ink-secondary">No ratings yet</span>
            )}
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-line">
            <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider block mb-1.5">
              Offer Acceptance Rate
            </span>
            <div className="flex items-center text-xl font-bold text-ink tabular-nums">
              <Percent className="w-5 h-5 mr-2 text-semantic-success" />
              {stats.acceptanceRate}% Selected
            </div>
          </div>
        </div>
      </section>

      {/* Company Experiences List */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-ink tracking-tight">
            Interview Experiences at {company.name}
          </h2>
          <p className="text-sm text-ink-secondary mt-1">
            Verified candidate reports from past recruitment drives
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
            description="Have you interviewed here? Be the first to share your experience!"
            actionLabel="Share Experience"
            actionLink={`/experiences/new?company=${company._id}`}
          />
        )}
      </section>
    </div>
  );
};
