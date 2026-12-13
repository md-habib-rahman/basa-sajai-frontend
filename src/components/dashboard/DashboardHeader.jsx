import React, { useState } from "react";
import {
  FiActivity,
  FiRefreshCw,
  FiPackage,
  FiTruck,
} from "react-icons/fi";

import QuickOrderModal from "../orders/QuickOrderModal";
// import ProductModal from "../inventory/ProductModal";

const SHORTCUTS = [
//   {
//     id: "inventory",
//     label: "Add Inventory",
//     component: ProductModal,
//     icon: FiPackage,
//   },
  {
    id: "order",
    label: "Create Order",
    component: QuickOrderModal,
    icon: FiTruck,
  },
];

export default function DashboardHeader({ onRefresh, isRefetching }) {
  const [activeModalId, setActiveModalId] = useState(null);

  const activeShortcut = SHORTCUTS.find((item) => item.id === activeModalId);
  const ActiveModal = activeShortcut?.component;

  return (
    <div className="flex flex-col gap-4 pb-3 border-b border-slate-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <FiActivity className="w-5 h-5 text-emerald-600" />
            Basa Sajai Command Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time operations dashboard, delivery tracking, and treasury
            performance.
          </p>
        </div>

        <button
          onClick={onRefresh}
          disabled={isRefetching}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors self-start sm:self-auto disabled:opacity-50"
        >
          <FiRefreshCw
            className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`}
          />
          Refresh Data
        </button>
      </div>

      {/* Shortcut action buttons */}
      <nav
        aria-label="Dashboard shortcuts"
        className="flex gap-2 overflow-x-auto -mx-1 px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {SHORTCUTS.map(({ id, label, icon: Icon }) => {
          const active = activeModalId === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveModalId(id)}
              className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                active
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Render active modal */}
      {ActiveModal && (
        <ActiveModal
          isOpen={true}
          onClose={() => setActiveModalId(null)}
          onSaved={onRefresh}
        />
      )}
    </div>
  );
}