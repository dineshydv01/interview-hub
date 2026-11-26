import React, { useState, useEffect } from "react";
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

export const HomePage = () => {
  const [search, setSearch] = useState("");
  const [latestExperiences, setLatestExperiences] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [expRes, compRes] = await Promise.all([
          api.get("/experiences?limit=6"),
          api.get("/companies"),
        ]);
        setLatestExperiences(expRes.data.experiences || []);
        setCompanies(compRes.data || []);
      } catch (err) {
        console.error("Home data error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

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
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 bg-gradient-to-b from-brand-50/60 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-100/80 text-brand-800 text-xs font-bold uppercase tracking-wider mb-6 animate-fadeIn">
            <Sparkles className="w-4 h-4 text-brand-600" />
            <span>Community-Driven Tech Placement Platform</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-[1.15]">
            Master Your Next Tech Interview with{" "}
            <span className="bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">
              Real Experiences
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
            Discover verified round-by-round interview breakdowns, question banks,
            and preparation tips shared by students and top engineers.
          </p>

          {/* Search Box */}
          <form
            onSubmit={handleSearch}
            className="mt-10 max-w-2xl mx-auto relative flex items-center shadow-xl shadow-brand-500/10 rounded-2xl bg-white border border-slate-200 p-2 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100 transition"
          >
            <Search className="w-5 h-5 text-slate-400 ml-3 flex-shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company (Google, Uber), role (SDE-1), or topic..."
              className="w-full px-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none text-sm md:text-base bg-transparent"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm rounded-xl transition shadow-sm flex items-center flex-shrink-0"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4 ml-1.5 hidden sm:inline" />
            </button>
          </form>

          {/* Quick tags */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-400">Popular:</span>
            {["Google", "Microsoft", "Amazon", "SDE Intern", "Frontend", "Backend"].map((tag) => (
              <button
                key={tag}
                onClick={() => navigate(`/experiences?search=${encodeURIComponent(tag)}`)}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-600 transition"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Metrics Counter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center space-x-4 p-3">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{companies.length || 7}+</p>
              <p className="text-xs font-medium text-slate-500">Companies Covered</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 p-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">{latestExperiences.length || 5}+</p>
              <p className="text-xs font-medium text-slate-500">Verified Reviews</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 p-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">100%</p>
              <p className="text-xs font-medium text-slate-500">Peer Reviewed</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 p-3">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900">Free</p>
              <p className="text-xs font-medium text-slate-500">Open Community</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Companies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Top Hiring Companies</h2>
            <p className="text-sm text-slate-500">Browse interview rounds and statistics by employer</p>
          </div>
          <Link
            to="/companies"
            className="inline-flex items-center text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {companies.slice(0, 6).map((comp) => (
            <Link
              key={comp._id}
              to={`/companies/${comp.slug}`}
              className="bg-white rounded-2xl border border-slate-200 hover:border-brand-400 p-5 flex flex-col items-center text-center shadow-sm hover:shadow-md transition group"
            >
              {comp.logo ? (
                <img
                  src={comp.logo}
                  alt={comp.name}
                  className="w-12 h-12 object-contain mb-3 group-hover:scale-105 transition-transform"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 mb-3">
                  <Building2 className="w-6 h-6" />
                </div>
              )}
              <h3 className="text-sm font-bold text-slate-900 group-hover:text-brand-600 transition truncate w-full">
                {comp.name}
              </h3>
              <p className="text-xs text-slate-400 mt-1 capitalize">{comp.type}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Experiences */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Latest Interview Experiences</h2>
            <p className="text-sm text-slate-500">Recently verified placement and internship debriefs</p>
          </div>
          <Link
            to="/experiences"
            className="inline-flex items-center text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            <span>View All Experiences</span>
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
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
            <p className="text-slate-500">No experiences published yet. Be the first to share one!</p>
          </div>
        )}
      </section>

      {/* Share CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-2xl relative z-10 space-y-4">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-brand-200 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Share anonymously or with your student profile</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Got Placed? Help Your Juniors Succeed.
            </h2>
            <p className="text-brand-100 text-sm sm:text-base leading-relaxed">
              Your detailed round breakdown can make the difference between rejection
              and an offer for fellow students. It takes less than 5 minutes to submit.
            </p>
            <div className="pt-2">
              <Link
                to="/experiences/new"
                className="inline-flex items-center px-6 py-3.5 bg-white text-brand-900 hover:bg-brand-50 font-bold text-sm rounded-xl shadow-lg transition"
              >
                <span>Submit Your Experience</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
