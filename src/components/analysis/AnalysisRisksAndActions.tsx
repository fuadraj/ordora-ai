import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ListChecks,
  MessageSquareMore,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import type { RecommendedAction } from "../../types/orderAnalysis";

interface AnalysisRisksAndActionsProps {
  criticalIssues: string[];
  warningFactors: string[];
  positiveFactors: string[];
  recommendedActions: RecommendedAction[];
  onReturnToForm: () => void;
  onOpenSimulator: () => void;
  onOpenNegotiation: () => void;
}

function getPriorityStyle(priority: RecommendedAction["priority"]): string {
  switch (priority) {
    case "High":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "Medium":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Low":
    default:
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
}

export function AnalysisRisksAndActions({
  criticalIssues,
  warningFactors,
  positiveFactors,
  recommendedActions,
  onReturnToForm,
  onOpenSimulator,
  onOpenNegotiation,
}: AnalysisRisksAndActionsProps) {
  return (
    <div className="space-y-6">
      {/* Section 7: Risk & Warning Panel */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Critical Issues */}
        <article className="rounded-2xl border border-rose-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
            <ShieldAlert size={18} className="text-rose-600" />
            Critical Issues ({criticalIssues.length})
          </div>
          {criticalIssues.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No critical blockers detected under current order inputs.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
              {criticalIssues.map((item) => (
                <li
                  key={item}
                  className="rounded-xl border border-rose-100 bg-rose-50/60 p-3"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Warnings */}
        <article className="rounded-2xl border border-amber-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
            <AlertTriangle size={18} className="text-amber-600" />
            Warnings ({warningFactors.length})
          </div>
          {warningFactors.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No operational or costing warnings flagged.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
              {warningFactors.map((item) => (
                <li
                  key={item}
                  className="rounded-xl border border-amber-100 bg-amber-50/60 p-3"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Positive Factors */}
        <article className="rounded-2xl border border-emerald-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
            <CheckCircle2 size={18} className="text-emerald-600" />
            Positive Factors ({positiveFactors.length})
          </div>
          {positiveFactors.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No strong positive indicators identified yet.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
              {positiveFactors.map((item) => (
                <li
                  key={item}
                  className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      {/* Section 8: Recommended Actions */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ListChecks size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                Recommended Actions
              </h3>
              <p className="text-xs text-slate-500">
                Action steps derived directly from order costing, capacity, and
                schedule findings
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenSimulator}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <SlidersHorizontal size={14} />
              What-If Simulator
            </button>

            <button
              type="button"
              onClick={onOpenNegotiation}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <MessageSquareMore size={14} />
              Negotiation Assistant
            </button>

            <button
              type="button"
              onClick={onReturnToForm}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
            >
              Adjust Order Terms
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {recommendedActions.map((action) => (
            <article
              key={action.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                  {action.category}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getPriorityStyle(
                    action.priority
                  )}`}
                >
                  {action.priority} Priority
                </span>
              </div>
              <h4 className="mt-2 text-sm font-bold text-slate-900">
                {action.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {action.detail}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
