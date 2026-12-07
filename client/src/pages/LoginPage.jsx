import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Sparkles, Mail, Lock, ArrowRight, AlertCircle, KeyRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { FormField, Input } from "../components/common/FormControls";
import { Button } from "../components/common/Button";

export const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid credentials. Please check your email and password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-600 to-accent-600 text-white flex items-center justify-center mx-auto shadow-card">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-[28px] sm:text-[32px] font-bold text-ink tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-ink-secondary">
            Sign in to access your dashboard, upvote, and share interviews
          </p>
        </div>

        {/* Demo Accounts Box */}
        <div className="p-4 bg-brand-50/70 border border-brand-200/80 rounded-2xl space-y-2.5">
          <div className="flex items-center space-x-2 text-xs font-semibold text-brand-800">
            <KeyRound className="w-4 h-4 text-brand-600" />
            <span>Quick Demo Accounts (Click to Fill)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("arjun@example.com", "password123")}
              className="p-2.5 bg-surface rounded-xl border border-brand-200/80 text-left hover:border-brand-600 transition shadow-card"
            >
              <p className="text-xs font-semibold text-ink">Student Account</p>
              <p className="text-xs text-ink-secondary truncate">arjun@example.com</p>
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@interviewhub.com", "adminpassword123")}
              className="p-2.5 bg-surface rounded-xl border border-brand-200/80 text-left hover:border-brand-600 transition shadow-card"
            >
              <p className="text-xs font-semibold text-ink">Admin Account</p>
              <p className="text-xs text-ink-secondary truncate">admin@interviewhub.com</p>
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-surface rounded-2xl border border-line p-6 sm:p-8 shadow-card space-y-6">
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-medium flex items-start space-x-2.5"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Email Address" htmlFor="login-email" required>
              <Input
                id="login-email"
                type="email"
                icon={Mail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu"
                autoComplete="email"
              />
            </FormField>

            <FormField label="Password" htmlFor="login-password" required>
              <Input
                id="login-password"
                type="password"
                icon={Lock}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </FormField>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full mt-2"
            >
              <span>{submitting ? "Signing In..." : "Sign In"}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center text-[13px] text-ink-secondary">
            Don't have an account yet?{" "}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700 hover:underline">
              Join Interview Hub
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
