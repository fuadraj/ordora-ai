import { ListChecks } from "lucide-react";
import type {
  NegotiationPriority,
  NegotiationRecommendationItem,
} from "../../types/negotiation";

interface NegotiationRecommendationsCardProps {
  items: NegotiationRecommendationItem[];
}

function getPriorityStyle(priority: NegotiationPriority): string {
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

export function NegotiationRecommendationsCard({
  items,
}: NegotiationRecommendationsCardProps) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
            Negotiation Recommendations
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Deterministic talking points generated from actual order risk
            findings
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <ListChecks size={18} />
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 sm:text-sm">
                {item.issue}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getPriorityStyle(
                  item.priority
                )}`}
              >
                {item.priority} Priority
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200/70 bg-white p-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Business Impact
                </p>
                <p className="mt-1 leading-relaxed text-slate-700">
                  {item.businessImpact}
                </p>
              </div>
              <div className="rounded-lg border border-blue-100 bg-blue-50/40 p-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-700">
                  Recommended Action
                </p>
                <p className="mt-1 leading-relaxed text-slate-800">
                  {item.recommendedAction}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
