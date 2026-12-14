import React from "react";
import {
  FiShield,
  FiCheckCircle,
  FiAlertTriangle,
  FiAlertOctagon,
  FiInfo,
  FiRefreshCw,
} from "react-icons/fi";

export default function FraudCheckCard({ data, loading, error, onRetry }) {
  if (loading) {
    return (
      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center gap-2.5 text-xs text-slate-500">
        <span className="loading loading-spinner loading-xs text-slate-600"></span>
        Checking courier delivery history...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl flex items-center justify-between text-xs text-rose-700">
        <span>{error}</span>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-white border border-rose-200 rounded-lg hover:bg-rose-50"
          >
            <FiRefreshCw className="w-3 h-3" /> Retry
          </button>
        )}
      </div>
    );
  }

  if (!data) return null;

  const { summary, decision, couriers } = data;

  // Style mapping based on backend decision level
  const stylesByLevel = {
    LOW_RISK: {
      container: "bg-emerald-50/70 border-emerald-200 text-emerald-900",
      badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
      icon: <FiCheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />,
    },
    MEDIUM_RISK: {
      container: "bg-amber-50/70 border-amber-200 text-amber-900",
      badge: "bg-amber-100 text-amber-800 border-amber-300",
      icon: <FiAlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
    },
    HIGH_RISK: {
      container: "bg-rose-50/80 border-rose-200 text-rose-900",
      badge: "bg-rose-100 text-rose-800 border-rose-300",
      icon: <FiAlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />,
    },
    NEW: {
      container: "bg-slate-50 border-slate-200 text-slate-800",
      badge: "bg-slate-200/70 text-slate-700 border-slate-300",
      icon: <FiInfo className="w-4 h-4 text-slate-500 shrink-0" />,
    },
  };

  const currentStyle = stylesByLevel[decision.level] || stylesByLevel.NEW;

  // Only show couriers that actually have parcel records
  const activeCouriers = (couriers || []).filter((c) => c.total > 0);

  return (
    <div
      className={`p-3 border rounded-xl space-y-2.5 text-xs ${currentStyle.container}`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {currentStyle.icon}
          <span className="font-bold text-xs">{decision.label}</span>
          <span
            className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${currentStyle.badge}`}
          >
            {summary.totalParcels > 0
              ? `${summary.successRate}% Success (${summary.totalDelivered}/${summary.totalParcels})`
              : "0 Past Orders"}
          </span>
        </div>

        {summary.totalParcels > 0 && (
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="text-emerald-700 font-semibold">
              Delivered: {summary.totalDelivered}
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-rose-700 font-semibold">
              Cancelled: {summary.totalCancel}
            </span>
          </div>
        )}
      </div>

      {/* Recommendation Text */}
      <p className="text-[11px] opacity-90 leading-relaxed">
        {decision.recommendation}
      </p>

      {/* Active Courier Breakdown */}
      {activeCouriers.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-black/5">
          {activeCouriers.map((c) => (
            <span
              key={c.name}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-white/80 border border-black/10 rounded-md text-[10px] font-mono text-slate-700"
            >
              <FiShield className="w-2.5 h-2.5 text-slate-400" />
              <strong>{c.name}:</strong> {c.delivered}✓ / {c.cancelled}✕
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
