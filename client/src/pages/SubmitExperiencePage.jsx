import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import {
  Building2,
  Calendar,
  Layers,
  Plus,
  Trash2,
  HelpCircle,
  Clock,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import api from "../api/client";
import { DifficultyStars } from "../components/common/DifficultyStars";
import { Toast } from "../components/common/Toast";
import { LoadingSpinner } from "../components/common/LoadingSpinner";

export const SubmitExperiencePage = () => {
  const { id } = useParams(); // present if editing
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  // Wizard state
  const [step, setStep] = useState(1);

  // Form Fields
  const [company, setCompany] = useState(searchParams.get("company") || "");
  const [role, setRole] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [offerType, setOfferType] = useState("fulltime");
  const [result, setResult] = useState("selected");
  const [overallDifficulty, setOverallDifficulty] = useState(3);
  const [tips, setTips] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Rounds array
  const [rounds, setRounds] = useState([
    {
      type: "online-test",
      duration: 60,
      difficulty: 3,
      description: "",
      questions: [""],
    },
  ]);

  // Fetch companies & existing experience if editing
  useEffect(() => {
    const init = async () => {
      try {
        const compRes = await api.get("/companies");
        setCompanies(compRes.data || []);

        if (id) {
          const expRes = await api.get(`/experiences/${id}`);
          const exp = expRes.data;
          setCompany(exp.company?._id || exp.company);
          setRole(exp.role);
          setYear(exp.year);
          setOfferType(exp.offerType);
          setResult(exp.result);
          setOverallDifficulty(exp.overallDifficulty);
          setTips(exp.tips || "");
          setIsAnonymous(exp.isAnonymous);
          if (exp.rounds && exp.rounds.length > 0) {
            setRounds(exp.rounds);
          }
        }
      } catch (err) {
        console.error("Initialization error:", err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  // Round management handlers
  const handleAddRound = () => {
    setRounds([
      ...rounds,
      {
        type: "technical",
        duration: 45,
        difficulty: 3,
        description: "",
        questions: [""],
      },
    ]);
  };

  const handleRemoveRound = (roundIndex) => {
    if (rounds.length <= 1) {
      setToast({ message: "At least one interview round is required", type: "error" });
      return;
    }
    setRounds(rounds.filter((_, idx) => idx !== roundIndex));
  };

  const handleRoundChange = (roundIndex, field, value) => {
    const updated = [...rounds];
    updated[roundIndex][field] = value;
    setRounds(updated);
  };

  const handleAddQuestion = (roundIndex) => {
    const updated = [...rounds];
    updated[roundIndex].questions.push("");
    setRounds(updated);
  };

  const handleQuestionChange = (roundIndex, questionIndex, value) => {
    const updated = [...rounds];
    updated[roundIndex].questions[questionIndex] = value;
    setRounds(updated);
  };

  const handleRemoveQuestion = (roundIndex, questionIndex) => {
    const updated = [...rounds];
    updated[roundIndex].questions = updated[roundIndex].questions.filter(
      (_, qIdx) => qIdx !== questionIndex
    );
    setRounds(updated);
  };

  const validateStep1 = () => {
    if (!company) {
      setToast({ message: "Please select a company", type: "error" });
      return false;
    }
    if (!role.trim()) {
      setToast({ message: "Please specify the job role / title", type: "error" });
      return false;
    }
    if (!year || year < 2015 || year > 2030) {
      setToast({ message: "Please specify a valid interview year", type: "error" });
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    for (let i = 0; i < rounds.length; i++) {
      if (!rounds[i].description.trim() && rounds[i].questions.filter(q => q.trim()).length === 0) {
        setToast({
          message: `Please provide a description or at least one question for Round ${i + 1}`,
          type: "error",
        });
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep1() || !validateStep2()) return;

    setSubmitting(true);
    try {
      // Clean up empty questions
      const cleanedRounds = rounds.map((r) => ({
        ...r,
        questions: r.questions.filter((q) => q.trim().length > 0),
      }));

      const payload = {
        company,
        role: role.trim(),
        year: Number(year),
        offerType,
        result,
        overallDifficulty: Number(overallDifficulty),
        tips: tips.trim(),
        isAnonymous,
        rounds: cleanedRounds,
      };

      if (id) {
        await api.put(`/experiences/${id}`, payload);
        navigate("/dashboard", {
          state: { message: "Experience updated! It will be reviewed by a moderator shortly." },
        });
      } else {
        await api.post("/experiences", payload);
        navigate("/dashboard", {
          state: {
            message:
              "Your experience was submitted successfully and will be published once reviewed!",
          },
        });
      }
    } catch (err) {
      setToast({
        message: err.response?.data?.message || "Failed to submit interview experience",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage text="Preparing submission form..." />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "success" })}
      />

      {/* Header */}
      <div>
        <Link
          to="/experiences"
          className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-brand-600 transition mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Cancel & Return
        </Link>
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5 text-brand-600" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {id ? "Edit Interview Experience" : "Share Your Interview Experience"}
            </h1>
            <p className="text-slate-500 text-sm">
              Help your peers prepare with an honest, detailed debrief
            </p>
          </div>
        </div>
      </div>

      {/* Wizard Step Progress Pills */}
      <div className="flex items-center space-x-3 pb-4 border-b border-slate-200">
        {[
          { stepNum: 1, label: "Basic Details" },
          { stepNum: 2, label: "Interview Rounds" },
          { stepNum: 3, label: "Tips & Anonymity" },
        ].map((s) => (
          <button
            key={s.stepNum}
            type="button"
            onClick={() => {
              if (s.stepNum === 2 && !validateStep1()) return;
              if (s.stepNum === 3 && (!validateStep1() || !validateStep2())) return;
              setStep(s.stepNum);
            }}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              step === s.stepNum
                ? "bg-brand-600 text-white shadow-sm"
                : step > s.stepNum
                ? "bg-brand-50 text-brand-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                step === s.stepNum
                  ? "bg-white text-brand-700"
                  : step > s.stepNum
                  ? "bg-brand-200 text-brand-800"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {s.stepNum}
            </span>
            <span className="hidden sm:inline">{s.label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* STEP 1: Basic Information */}
        {step === 1 && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
              1. General Opportunity Details
            </h2>

            {/* Company Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Company Name *
              </label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 focus:bg-white font-medium text-slate-800 transition"
              >
                <option value="">Select Company</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            {/* Job Role */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Job Role / Designation *
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Software Development Engineer (SDE-1), Frontend Intern"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 focus:bg-white text-slate-800 font-medium transition"
              />
            </div>

            {/* Offer Type & Year */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Offer Type *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "fulltime", label: "Full-Time" },
                    { id: "intern", label: "Internship" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setOfferType(t.id)}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition ${
                        offerType === t.id
                          ? "bg-brand-50 border-brand-500 text-brand-700 shadow-sm"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Interview Year *
                </label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  min="2015"
                  max="2030"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 focus:bg-white text-slate-800 font-medium transition"
                />
              </div>
            </div>

            {/* Outcome / Result */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Interview Outcome *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "selected", label: "Selected / Offered" },
                  { id: "rejected", label: "Rejected" },
                  { id: "waiting", label: "Awaiting Result" },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setResult(r.id)}
                    className={`py-2.5 px-3 text-xs font-bold rounded-xl border transition ${
                      result === r.id
                        ? "bg-brand-50 border-brand-500 text-brand-700 shadow-sm"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Overall Difficulty Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Overall Difficulty Rating *
                </label>
                <span className="text-xs font-semibold text-slate-700">
                  {overallDifficulty} of 5 Stars
                </span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <DifficultyStars
                  difficulty={overallDifficulty}
                  interactive
                  size="md"
                  onChange={(val) => setOverallDifficulty(val)}
                />
                <span className="text-xs text-slate-400 font-medium ml-2">
                  (Click a star to rate)
                </span>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
                className="inline-flex items-center px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-xl shadow-sm transition"
              >
                <span>Continue to Rounds</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Interview Rounds Builder */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  2. Interview Rounds Breakdown
                </h2>
                <p className="text-slate-500 text-xs">
                  Detail each evaluation stage: assessments, technical depth, and HR
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddRound}
                className="inline-flex items-center space-x-1 px-3.5 py-2 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold rounded-xl transition border border-brand-200"
              >
                <Plus className="w-4 h-4" />
                <span>Add Another Round</span>
              </button>
            </div>

            {rounds.map((round, rIndex) => (
              <div
                key={rIndex}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4 relative"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center space-x-3">
                    <span className="w-7 h-7 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                      {rIndex + 1}
                    </span>
                    <h3 className="font-bold text-sm text-slate-800">
                      Round {rIndex + 1} Assessment
                    </h3>
                  </div>

                  {rounds.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRound(rIndex)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="Delete round"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Round Type */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Round Type
                    </label>
                    <select
                      value={round.type}
                      onChange={(e) => handleRoundChange(rIndex, "type", e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-brand-500"
                    >
                      <option value="online-test">Online Assessment (OA)</option>
                      <option value="technical">Technical Interview</option>
                      <option value="system-design">System Design</option>
                      <option value="hr">HR / Behavioral</option>
                      <option value="managerial">Managerial / Fit</option>
                      <option value="group-discussion">Group Discussion</option>
                    </select>
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Duration (Minutes)
                    </label>
                    <input
                      type="number"
                      value={round.duration || 45}
                      onChange={(e) =>
                        handleRoundChange(rIndex, "duration", Number(e.target.value))
                      }
                      min="15"
                      max="180"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-brand-500"
                    />
                  </div>

                  {/* Difficulty */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">
                      Round Difficulty (1-5)
                    </label>
                    <div className="pt-1.5">
                      <DifficultyStars
                        difficulty={round.difficulty || 3}
                        interactive
                        size="sm"
                        onChange={(val) => handleRoundChange(rIndex, "difficulty", val)}
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Round Experience / Overview
                  </label>
                  <textarea
                    rows={2}
                    value={round.description}
                    onChange={(e) => handleRoundChange(rIndex, "description", e.target.value)}
                    placeholder="Briefly describe what happened in this round, interviewer demeanor, expectations..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white transition"
                  />
                </div>

                {/* Questions asked */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Questions Asked
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddQuestion(rIndex)}
                      className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      Add Question
                    </button>
                  </div>

                  {round.questions.map((q, qIndex) => (
                    <div key={qIndex} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={q}
                        onChange={(e) => handleQuestionChange(rIndex, qIndex, e.target.value)}
                        placeholder={`Question ${qIndex + 1}: e.g. Implement LRU Cache in O(1)`}
                        className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-brand-500 focus:bg-white"
                      />
                      {round.questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(rIndex, qIndex)}
                          className="p-2 text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center px-4 py-2 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Previous Step
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="inline-flex items-center px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm rounded-xl shadow-sm transition"
              >
                <span>Continue to Tips & Review</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Advice, Tips & Anonymity */}
        {step === 3 && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
              3. Preparation Advice & Privacy Preferences
            </h2>

            {/* Preparation Tips */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Preparation Tips & Advice for Candidates
              </label>
              <textarea
                rows={4}
                value={tips}
                onChange={(e) => setTips(e.target.value)}
                placeholder="What topics should applicants prioritize? Which online sheets, resources, or interview techniques proved most useful?"
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-800 focus:outline-none focus:border-brand-500 focus:bg-white leading-relaxed transition"
              />
            </div>

            {/* Anonymous Toggle */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                  <ShieldCheck className="w-5 h-5 text-brand-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Post Anonymously</h4>
                  <p className="text-xs text-slate-500">
                    Your name and profile avatar will be hidden from the public feed
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-5 h-5 text-brand-600 rounded border-slate-300 focus:ring-brand-500 cursor-pointer"
              />
            </div>

            {/* Review and Submit Actions */}
            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center px-4 py-2 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Previous Step
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-brand-500/20 transition disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                <span>{submitting ? "Submitting..." : id ? "Update Experience" : "Submit for Moderation"}</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
