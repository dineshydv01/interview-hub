import React from "react";

export const ResultBadge = ({ result }) => {
  const styles = {
    selected: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    rejected: "bg-rose-50 text-rose-700 border-rose-200/80",
    waiting: "bg-amber-50 text-amber-700 border-amber-200/80",
  };

  const dots = {
    selected: "bg-semantic-success",
    rejected: "bg-semantic-error",
    waiting: "bg-semantic-warning",
  };

  const labels = {
    selected: "Selected",
    rejected: "Rejected",
    waiting: "Decision Pending",
  };

  const currentStyle = styles[result] || "bg-slate-50 text-slate-700 border-line";
  const label = labels[result] || result;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${currentStyle}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${dots[result] || "bg-slate-400"}`}
      />
      {label}
    </span>
  );
};

export const OfferTypeBadge = ({ type }) => {
  const isIntern = type === "intern";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
        isIntern
          ? "bg-accent-50 text-accent-700 border-accent-100"
          : "bg-blue-50 text-blue-700 border-blue-200/80"
      }`}
    >
      {isIntern ? "Internship" : "Full-Time"}
    </span>
  );
};

export const InterviewTypeBadge = ({ type }) => {
  if (!type) return null;
  const isOnCampus = type === "on-campus";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
        isOnCampus
          ? "bg-teal-50 text-teal-700 border-teal-200/80"
          : "bg-slate-100 text-slate-700 border-line"
      }`}
    >
      {isOnCampus ? "On-campus" : "Off-campus"}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const styles = {
    approved: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    pending: "bg-amber-50 text-amber-700 border-amber-200/80",
    rejected: "bg-rose-50 text-rose-700 border-rose-200/80",
  };

  const labels = {
    approved: "Approved & Live",
    pending: "Pending Review",
    rejected: "Rejected",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[status] || "bg-slate-100 text-slate-700 border-line"
      }`}
    >
      {labels[status] || status}
    </span>
  );
};

export const CompanyTypeBadge = ({ type }) => {
  const styles = {
    product: "bg-brand-50 text-brand-700 border-brand-200/80",
    service: "bg-blue-50 text-blue-700 border-blue-200/80",
    startup: "bg-accent-50 text-accent-700 border-accent-100",
    "non-tech": "bg-amber-50 text-amber-700 border-amber-200/80",
    other: "bg-slate-100 text-slate-700 border-line",
  };

  const labels = {
    product: "Product",
    service: "Service",
    startup: "Startup",
    "non-tech": "Non-tech",
    other: "Other",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
        styles[type] || "bg-slate-50 text-slate-700 border-line"
      }`}
    >
      {labels[type] || type}
    </span>
  );
};
