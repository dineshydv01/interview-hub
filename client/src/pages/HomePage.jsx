import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building2,
  Users,
  Award,
  Layers,
  ChevronRight,
} from "lucide-react";
import api from "../api/client";
import { ExperienceCard } from "../components/experience/ExperienceCard";
import { CardSkeleton } from "../components/common/LoadingSpinner";
import { CompanyLogo } from "../components/common/CompanyLogo";
import { CompanyTypeBadge } from "../components/common/Badge";
import { Button } from "../components/common/Button";
import { ErrorState } from "../components/common/ErrorState";

export const HomePage = () => {
  const [search, setSearch] = useState("");
  const [latestExperiences, setLatestExperiences] = useState([]);
  const [totalExperiences, setTotalExperiences] = useState(0);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const fetchHomeData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [expRes, compRes] = await Promise.all([
        api.get("/experiences?limit=6"),
        api.get("/companies"),
      ]);
      const exps = expRes.data.experiences || [];
      setLatestExperiences(exps);
      setTotalExperiences(expRes.data.pagination?.total ?? exps.length);
      setCompanies(compRes.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load recent experiences and companies."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/experiences?search=${encodeURIComponent(search.trim())}`);
    } else {
      navigate("/experiences");
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-brand-50/70 via-surface to-canvas pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-semibold tracking-wide mb-6 animate-fadeIn">
            <Sparkles className="w-3.5 h-3.5 text-accent-600" />
            <span>Community-Driven Tech Interview Platform</span>
          </div>

          <h1 className="text-[34px] sm:text-[46px] lg:text-[54px] font-extrabold tracking-tight text-ink max-w-4xl mx-auto leading-[1.12]">
            Prepare Smarter with{" "}
            <span className="bg-gradient-to-r from-brand-600 to-accent-600 bg-clip-text text-transparent">
              Real Interview Experiences
            </span>
          </h1>

          <p className="mt-5 text-[15px] sm:text-base text-ink-secondary max-w-2xl mx-auto leading-relaxed">
            Explore verified round-by-round breakdowns, real technical questions, and
            honest preparation advice shared by students and engineers.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-9 max-w-2xl mx-auto flex items-center rounded-2xl bg-surface border border-line p-1.5 shadow-card focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/15 transition"
          >
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-ink-muted ml-3 flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search interview experiences"
              placeholder="Search company, role (SDE-1), or topic..."
              className="min-w-0 flex-1 px-2.5 sm:px-4 py-2.5 text-ink placeholder:text-ink-muted focus:outline-none text-sm sm:text-[15px] bg-transparent"
            />
            <Button type="submit" variant="primary" size="md" className="flex-shrink-0">
              <span>Explore</span>
              <ArrowRight className="w-4 h-4 hidden sm:inline" />
            </Button>
          </form>

          {/* Quick Search Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-ink-secondary">
            <span className="font-medium text-ink-muted">Popular:</span>
            {["Google", "Microsoft", "Amazon", "SDE Intern", "Frontend", "Backend"].map(
              (tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => navigate(`/experiences?search=${encodeURIComponent(tag)}`)}
                  className="px-3 py-1 bg-surface hover:bg-slate-50 hover:border-brand-300 hover:text-brand-600 border border-line rounded-lg text-ink-secondary font-medium transition"
                >
                  {tag}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* Platform Statistics Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-surface rounded-2xl border border-line p-3.5 sm:p-5 shadow-card flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 w-full">
              <p className="text-lg sm:text-2xl font-bold text-ink tabular-nums leading-tight break-words">
                {loading ? "—" : companies.length}
              </p>
              <p className="text-xs sm:text-[13px] text-ink-secondary leading-snug break-words mt-0.5">
                Companies Listed
              </p>
            </div>
          </div>

          <div className="bg-surface rounded-2xl border border-line p-3.5 sm:p-5 shadow-card flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-emerald-50 text-semantic-success flex items-center justify-center flex-shrink-0">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 w-full">
              <p className="text-lg sm:text-2xl font-bold text-ink tabular-nums leading-tight break-words">
                {loading ? "—" : totalExperiences}
              </p>
              <p className="text-xs sm:text-[13px] text-ink-secondary leading-snug break-words mt-0.5">
                Verified Reviews
              </p>
            </div>
          </div>

          <div className="bg-surface rounded-2xl border border-line p-3.5 sm:p-5 shadow-card flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center flex-shrink-0">
              <Award className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 w-full">
              <p className="text-lg sm:text-2xl font-bold text-ink leading-tight break-words">
                Moderated
              </p>
              <p className="text-xs sm:text-[13px] text-ink-secondary leading-snug break-words mt-0.5">
                Quality Checked
              </p>
            </div>
          </div>

          <div className="bg-surface rounded-2xl border border-line p-3.5 sm:p-5 shadow-card flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-blue-50 text-semantic-info flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0 w-full">
              <p className="text-lg sm:text-2xl font-bold text-ink leading-tight break-words">
                Open
              </p>
              <p className="text-xs sm:text-[13px] text-ink-secondary leading-snug break-words mt-0.5">
                Student Community
              </p>
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ErrorState message={error} onRetry={fetchHomeData} />
        </section>
      ) : (
        <>
          {/* Top Hiring Companies */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <h2 className="text-2xl sm:text-[26px] font-bold text-ink tracking-tight">
                  Top Companies
                </h2>
                <p className="text-sm text-ink-secondary mt-1">
                  Browse interview rounds and hiring insights by organization
                </p>
              </div>
              <Link
                to="/companies"
                className="inline-flex items-center text-sm font-medium text-brand-600 hover:text-brand-700 transition self-start sm:self-auto"
              >
                <span>View all companies</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-surface rounded-2xl border border-line p-5 h-36 animate-pulse flex flex-col items-center justify-center space-y-3"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-200/80" />
                    <div className="w-20 h-3.5 rounded bg-slate-200/80" />
                  </div>
                ))}
              </div>
            ) : companies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {companies.slice(0, 6).map((comp) => (
                  <Link
                    key={comp._id}
                    to={`/companies/${comp.slug}`}
                    className="bg-surface rounded-2xl border border-line hover:border-brand-300 p-5 flex flex-col items-center text-center shadow-card hover:shadow-card-hover transition-all duration-200 group"
                  >
                    <CompanyLogo
                      src={comp.logo}
                      name={comp.name}
                      size="md"
                      className="mb-3 group-hover:scale-105 transition-transform"
                    />
                    <h3 className="text-sm font-semibold text-ink group-hover:text-brand-600 transition-colors truncate w-full">
                      {comp.name}
                    </h3>
                    <div className="mt-2">
                      <CompanyTypeBadge type={comp.type} />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="bg-surface rounded-2xl border border-line p-8 text-center text-sm text-ink-secondary">
                No companies have been added yet.
              </div>
            )}
          </section>

          {/* Latest Interview Experiences */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <h2 className="text-2xl sm:text-[26px] font-bold text-ink tracking-tight">
                  Recent Interview Experiences
                </h2>
                <p className="text-sm text-ink-secondary mt-1">
                  Latest verified placement and internship debriefs from peers
                </p>
              </div>
              <Link
                to="/experiences"
                className="inline-flex items-center text-sm font-medium text-brand-600 hover:text-brand-700 transition self-start sm:self-auto"
              >
                <span>Browse all experiences</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </div>
            ) : latestExperiences.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {latestExperiences.map((exp) => (
                  <ExperienceCard key={exp._id} experience={exp} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-surface rounded-2xl border border-line p-8 shadow-card">
                <p className="text-ink-secondary text-sm mb-4">
                  No experiences published yet. Be the first to contribute!
                </p>
                <Button to="/experiences/new" variant="primary" size="sm">
                  Share Experience
                </Button>
              </div>
            )}
          </section>
        </>
      )}

      {/* Primary CTA Banner (Deep Indigo -> Violet Gradient per design guidelines) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-700 via-brand-600 to-accent-600 rounded-3xl p-6 sm:p-12 text-white shadow-elevated">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/15 text-white/95 text-xs font-medium backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Post publicly or anonymously anytime</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              Recently Interviewed? Help Fellow Students Succeed.
            </h2>
            <p className="text-indigo-100 text-[15px] leading-relaxed">
              Share your round-by-round breakdown, questions asked, and preparation tips.
              Every verified experience helps candidates walk into their interviews with clarity.
            </p>
            <div className="pt-2">
              <Button
                to="/experiences/new"
                variant="secondary"
                size="lg"
                className="text-brand-700 font-semibold border-0 shadow-md"
              >
                <span>Submit Your Experience</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
