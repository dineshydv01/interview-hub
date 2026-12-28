import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import {
  Plus,
  Trash2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Check,
} from "lucide-react";
import api from "../api/client";
import { DifficultyStars } from "../components/common/DifficultyStars";
import { Toast } from "../components/common/Toast";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { ErrorState } from "../components/common/ErrorState";
import { Button } from "../components/common/Button";
import { FormField, Input, Select, Textarea } from "../components/common/FormControls";

export const SubmitExperiencePage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });

  const [step, setStep] = useState(1);

  const [company, setCompany] = useState(searchParams.get("company") || "");
  const [companyMode, setCompanyMode] = useState("select"); // "select" | "manual"
  const [customCompanyName, setCustomCompanyName] = useState("");
  const [customCompanyType, setCustomCompanyType] = useState("product");
  const [role, setRole] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [offerType, setOfferType] = useState("fulltime");
  const [interviewType, setInterviewType] = useState("on-campus");
  const [result, setResult] = useState("selected");
  const [overallDifficulty, setOverallDifficulty] = useState(3);
  const [tips, setTips] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [rounds, setRounds] = useState([
    {
      type: "online-test",
      duration: 60,
      difficulty: 3,
      description: "",
      questions: [""],
    },
  ]);

  const init = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const compRes = await api.get("/companies");
      const loadedCompanies = Array.isArray(compRes.data) ? compRes.data : [];

      if (id) {
        const expRes = await api.get(`/experiences/${id}`);
        const exp = expRes.data;
        const expCompanyObj =
          exp.company && typeof exp.company === "object" ? exp.company : null;
        const expCompanyId = expCompanyObj?._id || exp.company || "";

        if (
          expCompanyObj &&
          expCompanyId &&
          !loadedCompanies.some((c) => c._id === expCompanyId)
        ) {
          setCompanies([...loadedCompanies, expCompanyObj]);
        } else {
          setCompanies(loadedCompanies);
        }

        setCompany(expCompanyId);
        setRole(exp.role);
        setYear(exp.year);
        setOfferType(exp.offerType);
        setInterviewType(exp.interviewType || "on-campus");
        setResult(exp.result);
        setOverallDifficulty(exp.overallDifficulty);
        setTips(exp.tips || "");
        setIsAnonymous(exp.isAnonymous);
        if (exp.rounds && exp.rounds.length > 0) {
          setRounds(
            exp.rounds.map((r) => ({
              ...r,
              duration: r.duration ?? "",
              questions: r.questions && r.questions.length > 0 ? r.questions : [""],
            }))
          );
        }
      } else {
        setCompanies(loadedCompanies);
      }
    } catch (err) {
      setLoadError(
        err.response?.data?.message || "Failed to load form data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    init();
  }, [init]);

  const handleAddRound = () => {
    setRounds((prev) => [
      ...prev,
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
    setRounds((prev) => prev.filter((_, idx) => idx !== roundIndex));
  };

  const handleRoundChange = (roundIndex, field, value) => {
    setRounds((prev) =>
      prev.map((r, idx) => (idx === roundIndex ? { ...r, [field]: value } : r))
    );
  };

  const handleAddQuestion = (roundIndex) => {
    setRounds((prev) =>
      prev.map((r, idx) =>
        idx === roundIndex ? { ...r, questions: [...r.questions, ""] } : r
      )
    );
  };

  const handleQuestionChange = (roundIndex, questionIndex, value) => {
    setRounds((prev) =>
      prev.map((r, idx) =>
        idx === roundIndex
          ? {
              ...r,
              questions: r.questions.map((q, qIdx) =>
                qIdx === questionIndex ? value : q
              ),
            }
          : r
      )
    );
  };

  const handleRemoveQuestion = (roundIndex, questionIndex) => {
    setRounds((prev) =>
      prev.map((r, idx) =>
        idx === roundIndex
          ? { ...r, questions: r.questions.filter((_, qIdx) => qIdx !== questionIndex) }
          : r
      )
    );
  };

  const isManualCompany = companyMode === "manual";

  const switchToManualMode = () => {
    setCompanyMode("manual");
    setCompany("");
  };

  const switchToSelectMode = () => {
    setCompanyMode("select");
    setCustomCompanyName("");
    setCustomCompanyType("product");
  };

  const matchedExistingCompany = isManualCompany && customCompanyName.trim()
    ? companies.find(
        (c) =>
          c.name.trim().toLowerCase() === customCompanyName.trim().toLowerCase()
      )
    : null;

  const validateStep1 = () => {
    if (!isManualCompany && !company) {
      setToast({ message: "Please select a company or enter one manually", type: "error" });
      return false;
    }
    if (isManualCompany && !customCompanyName.trim()) {
      setToast({ message: "Please enter the company name", type: "error" });
      return false;
    }
    if (!role.trim()) {
      setToast({ message: "Please specify the job role / title", type: "error" });
      return false;
    }
    if (!["on-campus", "off-campus"].includes(interviewType)) {
      setToast({ message: "Please select an interview type (On-campus or Off-campus)", type: "error" });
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
      const dur = rounds[i].duration;
      if (dur !== "" && dur !== undefined && dur !== null) {
        const numDur = Number(dur);
        if (!Number.isInteger(numDur) || numDur <= 0 || numDur > 600) {
          setToast({
            message: `Please enter a valid positive duration (1–600 minutes) for Round ${i + 1}`,
            type: "error",
          });
          return false;
        }
      }
      const hasDesc = rounds[i].description?.trim();
      const hasQuestions = rounds[i].questions?.some((q) => q.trim());
      if (!hasDesc && !hasQuestions) {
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
      const cleanedRounds = rounds.map((r) => ({
        ...r,
        duration:
          r.duration === "" || r.duration === undefined || r.duration === null
            ? undefined
            : Number(r.duration),
        questions: r.questions.filter((q) => q.trim().length > 0),
      }));

      const payload = {
        ...(isManualCompany
          ? {
              customCompanyName: customCompanyName.trim(),
              customCompanyType,
            }
          : { company }),
        role: role.trim(),
        year: Number(year),
        offerType,
        interviewType,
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

  if (loadError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <ErrorState message={loadError} onRetry={init} />
      </div>
    );
  }

  const steps = [
    { stepNum: 1, label: "Basic Details" },
    { stepNum: 2, label: "Interview Rounds" },
    { stepNum: 3, label: "Tips & Privacy" },
  ];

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
          to={id ? "/dashboard" : "/experiences"}
          className="inline-flex items-center text-sm font-medium text-ink-secondary hover:text-brand-600 transition mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Cancel & Return
        </Link>
        <div className="flex items-start sm:items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-200/80 text-brand-600 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[26px] sm:text-[32px] font-bold text-ink tracking-tight leading-tight">
              {id ? "Edit Interview Experience" : "Share Interview Experience"}
            </h1>
            <p className="text-ink-secondary text-sm mt-0.5">
              Help fellow candidates prepare with an honest, structured breakdown
            </p>
          </div>
        </div>
      </div>

      {/* Clear 3-Step Wizard Progress Bar */}
      <nav aria-label="Submission steps" className="bg-surface rounded-2xl border border-line p-3 sm:p-4 shadow-card">
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {steps.map((s) => {
            const isCurrent = step === s.stepNum;
            const isCompleted = step > s.stepNum;
            return (
              <button
                key={s.stepNum}
                type="button"
                onClick={() => {
                  if (s.stepNum === 2 && !validateStep1()) return;
                  if (s.stepNum === 3 && (!validateStep1() || !validateStep2())) return;
                  setStep(s.stepNum);
                }}
                className={`flex items-center justify-center sm:justify-start space-x-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition min-h-[42px] ${
                  isCurrent
                    ? "bg-brand-600 text-white shadow-sm"
                    : isCompleted
                    ? "bg-brand-50 text-brand-700 border border-brand-200/80"
                    : "bg-slate-50 text-ink-secondary hover:bg-slate-100"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                    isCurrent
                      ? "bg-white text-brand-700"
                      : isCompleted
                      ? "bg-brand-600 text-white"
                      : "bg-slate-200 text-ink-secondary"
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.stepNum}
                </span>
                <span className="hidden sm:inline truncate">{s.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* STEP 1: Basic Information */}
        {step === 1 && (
          <div className="bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-card space-y-6 animate-fadeIn">
            <h2 className="text-lg font-semibold text-ink pb-3 border-b border-slate-100">
              1. General Opportunity Details
            </h2>

            {!isManualCompany ? (
              <div className="space-y-2.5">
                <FormField label="Company Name" htmlFor="exp-company" required>
                  <Select
                    id="exp-company"
                    value={company}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "__other__") {
                        switchToManualMode();
                      } else {
                        setCompany(val);
                        setCustomCompanyName("");
                      }
                    }}
                  >
                    <option value="">Select Company</option>
                    {companies.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.type})
                      </option>
                    ))}
                    <option value="__other__">Other / Company Not Listed</option>
                  </Select>
                </FormField>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">
                    Showing {companies.length} listed{" "}
                    {companies.length === 1 ? "company" : "companies"} from database.
                  </span>
                  <button
                    type="button"
                    onClick={switchToManualMode}
                    className="font-semibold text-brand-600 hover:text-brand-700 hover:underline focus:outline-none"
                  >
                    Company not listed? Enter company name manually.
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 border border-line rounded-xl space-y-4 animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line">
                  <span className="text-xs font-semibold text-ink uppercase tracking-wider">
                    Manual Company Entry
                  </span>
                  <button
                    type="button"
                    onClick={switchToSelectMode}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline focus:outline-none"
                  >
                    Choose from listed companies instead
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <FormField
                      label="Company Name"
                      htmlFor="exp-custom-company"
                      required
                      hint={
                        matchedExistingCompany
                          ? `Already listed as "${matchedExistingCompany.name}" — submitting will link to this existing company.`
                          : "Enter the full name of the company you interviewed with."
                      }
                    >
                      <Input
                        id="exp-custom-company"
                        type="text"
                        value={customCompanyName}
                        onChange={(e) => setCustomCompanyName(e.target.value)}
                        placeholder="Enter company name"
                        required
                      />
                    </FormField>
                  </div>

                  <FormField label="Company Type" htmlFor="exp-custom-company-type">
                    <Select
                      id="exp-custom-company-type"
                      value={customCompanyType}
                      onChange={(e) => setCustomCompanyType(e.target.value)}
                    >
                      <option value="product">Product</option>
                      <option value="service">Service</option>
                      <option value="startup">Startup</option>
                      <option value="non-tech">Non-tech</option>
                      <option value="other">Other</option>
                    </Select>
                  </FormField>
                </div>
              </div>
            )}

            <FormField label="Job Role / Designation" htmlFor="exp-role" required>
              <Input
                id="exp-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Software Development Engineer (SDE-1), Frontend Intern"
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Offer Type" required>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: "fulltime", label: "Full-Time" },
                    { id: "intern", label: "Internship" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setOfferType(t.id)}
                      className={`py-2.5 px-3 text-[13px] font-medium rounded-xl border transition min-h-[42px] ${
                        offerType === t.id
                          ? "bg-brand-50 border-brand-600 text-brand-700"
                          : "bg-surface border-line text-ink-secondary hover:bg-slate-50 hover:text-ink"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </FormField>

              <FormField label="Interview Year" htmlFor="exp-year" required>
                <Input
                  id="exp-year"
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  min="2015"
                  max="2030"
                />
              </FormField>
            </div>

            <FormField label="Interview Type" required>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: "on-campus", label: "On-campus" },
                  { id: "off-campus", label: "Off-campus" },
                ].map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => setInterviewType(it.id)}
                    className={`py-2.5 px-3 text-[13px] font-medium rounded-xl border transition min-h-[42px] ${
                      interviewType === it.id
                        ? "bg-brand-50 border-brand-600 text-brand-700"
                        : "bg-surface border-line text-ink-secondary hover:bg-slate-50 hover:text-ink"
                    }`}
                  >
                    {it.label}
                  </button>
                ))}
              </div>
            </FormField>

            <FormField label="Interview Outcome" required>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: "selected", label: "Selected / Offered" },
                  { id: "rejected", label: "Rejected" },
                  { id: "waiting", label: "Awaiting Result" },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setResult(r.id)}
                    className={`py-2.5 px-3 text-[13px] font-medium rounded-xl border transition min-h-[42px] ${
                      result === r.id
                        ? "bg-brand-50 border-brand-600 text-brand-700"
                        : "bg-surface border-line text-ink-secondary hover:bg-slate-50 hover:text-ink"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </FormField>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[13px] font-medium text-ink">
                  Overall Difficulty Rating <span className="text-rose-600">*</span>
                </span>
                <span className="text-xs font-semibold text-brand-700">
                  {overallDifficulty} of 5 Stars
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 p-3.5 bg-slate-50 rounded-xl border border-line">
                <DifficultyStars
                  difficulty={overallDifficulty}
                  interactive
                  size="md"
                  onChange={(val) => setOverallDifficulty(val)}
                />
                <span className="text-xs text-ink-secondary">Click a star to rate</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => {
                  if (validateStep1()) setStep(2);
                }}
              >
                <span>Continue to Rounds</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: Interview Rounds Builder */}
        {step === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-ink tracking-tight">
                  2. Interview Rounds Breakdown
                </h2>
                <p className="text-ink-secondary text-sm mt-0.5">
                  Detail each evaluation stage, duration, and questions asked
                </p>
              </div>
              <Button type="button" variant="soft" size="sm" onClick={handleAddRound}>
                <Plus className="w-4 h-4" />
                <span>Add Round</span>
              </Button>
            </div>

            {rounds.map((round, rIndex) => (
              <div
                key={rIndex}
                className="bg-surface rounded-2xl border border-line p-5 sm:p-6 shadow-card space-y-5"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center space-x-3">
                    <span className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center font-semibold text-xs">
                      {rIndex + 1}
                    </span>
                    <h3 className="font-semibold text-base text-ink">
                      Round {rIndex + 1}
                    </h3>
                  </div>

                  {rounds.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRound(rIndex)}
                      aria-label={`Remove round ${rIndex + 1}`}
                      className="p-2 text-ink-muted hover:text-semantic-error hover:bg-rose-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField label="Round Type" htmlFor={`round-type-${rIndex}`}>
                    <Select
                      id={`round-type-${rIndex}`}
                      value={round.type}
                      onChange={(e) => handleRoundChange(rIndex, "type", e.target.value)}
                    >
                      <option value="online-test">Online Assessment (OA)</option>
                      <option value="technical">Technical Interview</option>
                      <option value="system-design">System Design</option>
                      <option value="hr">HR / Behavioral</option>
                      <option value="managerial">Managerial / Fit</option>
                      <option value="group-discussion">Group Discussion</option>
                    </Select>
                  </FormField>

                  <FormField label="Duration (Minutes)" htmlFor={`round-dur-${rIndex}`}>
                    <Input
                      id={`round-dur-${rIndex}`}
                      type="number"
                      value={round.duration ?? ""}
                      placeholder="Enter duration in minutes"
                      onKeyDown={(e) => {
                        if (["e", "E", "+", "-", "."].includes(e.key)) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, "");
                        handleRoundChange(
                          rIndex,
                          "duration",
                          raw === "" ? "" : Number(raw)
                        );
                      }}
                      min="1"
                      max="600"
                    />
                  </FormField>

                  <FormField label="Round Difficulty (1–5)">
                    <div className="min-h-[42px] px-3.5 bg-slate-50 border border-line rounded-xl flex items-center">
                      <DifficultyStars
                        difficulty={round.difficulty || 3}
                        interactive
                        size="sm"
                        onChange={(val) => handleRoundChange(rIndex, "difficulty", val)}
                      />
                    </div>
                  </FormField>
                </div>

                <FormField
                  label="Round Overview"
                  htmlFor={`round-desc-${rIndex}`}
                >
                  <Textarea
                    id={`round-desc-${rIndex}`}
                    rows={3}
                    value={round.description}
                    onChange={(e) =>
                      handleRoundChange(rIndex, "description", e.target.value)
                    }
                    placeholder="Briefly describe the format, interviewer expectations, and follow-up discussions..."
                  />
                </FormField>

                {/* Questions Asked */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-ink">
                      Questions Asked
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddQuestion(rIndex)}
                      className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center py-1"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      Add Question
                    </button>
                  </div>

                  {round.questions.map((q, qIndex) => (
                    <div key={qIndex} className="flex items-center space-x-2">
                      <Input
                        type="text"
                        value={q}
                        onChange={(e) =>
                          handleQuestionChange(rIndex, qIndex, e.target.value)
                        }
                        aria-label={`Round ${rIndex + 1} Question ${qIndex + 1}`}
                        placeholder={`Question ${qIndex + 1}: e.g. Implement LRU Cache in O(1)`}
                      />
                      {round.questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(rIndex, qIndex)}
                          aria-label={`Remove question ${qIndex + 1}`}
                          className="p-2.5 text-ink-muted hover:text-semantic-error hover:bg-rose-50 rounded-xl transition flex-shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button type="button" variant="secondary" size="md" onClick={() => setStep(1)}>
                <ArrowLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
              >
                <span>Continue to Tips & Submit</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: Advice & Privacy */}
        {step === 3 && (
          <div className="bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-card space-y-6 animate-fadeIn">
            <h2 className="text-lg font-semibold text-ink pb-3 border-b border-slate-100">
              3. Preparation Advice & Privacy
            </h2>

            <FormField
              label="Preparation Tips & Advice for Candidates"
              htmlFor="exp-tips"
            >
              <Textarea
                id="exp-tips"
                rows={4}
                value={tips}
                onChange={(e) => setTips(e.target.value)}
                placeholder="What topics should applicants prioritize? Which resources or interview habits proved most useful?"
              />
            </FormField>

            <label className="p-4 bg-slate-50 rounded-2xl border border-line flex items-center justify-between gap-4 cursor-pointer hover:border-brand-300 transition">
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-surface border border-line flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-5 h-5 text-brand-600" />
                </div>
                <div>
                  <span className="text-sm font-semibold text-ink block">
                    Post Anonymously
                  </span>
                  <span className="text-xs text-ink-secondary">
                    Your name and avatar will be hidden from the public feed
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-5 h-5 text-brand-600 rounded border-slate-300 focus:ring-brand-500 cursor-pointer flex-shrink-0"
              />
            </label>

            <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <Button type="button" variant="secondary" size="md" onClick={() => setStep(2)}>
                <ArrowLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </Button>
              <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {submitting
                    ? "Submitting..."
                    : id
                    ? "Update Experience"
                    : "Submit for Moderation"}
                </span>
              </Button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
