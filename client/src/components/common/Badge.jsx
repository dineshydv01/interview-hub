import React from "react";

export const ResultBadge = ({ result }) => {
  const styles = {
    selected: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected: "bg-rose-50 text-rose-700 border-rose-200",
    waiting: "bg-amber-50 text-amber-700 border-amber-200",
  };

  const labels = {
    selected: "Selected",
    rejected: "Rejected",
    waiting: "Decision Pending",
  };

  const currentStyle = styles[result] || "bg-slate-50 text-slate-700 border-slate-200";
  const label = labels[result] || result;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${currentStyle}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
          result === "selected"
            ? "bg-emerald-500"
            : result === "rejected"
            ? "bg-rose-500"
            : "bg-amber-500"
        }`}
      />
      {label}
    </span>
  );
};

export const OfferTypeBadge = ({ type }) => {
  const isIntern = type === "intern";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${
        isIntern
          ? "bg-indigo-50 text-indigo-700 border-indigo-200"
          : "bg-blue-50 text-blue-700 border-blue-200"
      }`}
    >
      {isIntern ? "Internship" : "Full-Time"}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const styles = {
    approved: "bg-emerald-100 text-emerald-800",
    pending: "bg-amber-100 text-amber-800",
    rejected: "bg-red-100 text-red-800",
  };

  const labels = {
    approved: "Approved & Live",
    pending: "Pending Review",
    rejected: "Rejected",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-800"
      }`}
    >
      {labels[status] || status}
    </span>
  );
};

export const CompanyTypeBadge = ({ type }) => {
  const styles = {
    product: "bg-purple-50 text-purple-700 border-purple-200",
    service: "bg-cyan-50 text-cyan-700 border-cyan-200",
    startup: "bg-orange-50 text-orange-700 border-orange-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border capitalize ${
        styles[type] || "bg-slate-50 text-slate-700 border-slate-200"
      }`}
    >
      {type}
    </span>
  );
};
