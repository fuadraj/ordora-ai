import { AlertTriangle, Info, ShieldAlert } from "lucide-react";
import type { OrderAnalysisResult } from "../../types/orderAnalysis";
import { RecommendationBadge } from "./RecommendationBadge";

interface SimulatorRiskSummaryProps {
  simulated: OrderAnalysisResult;
}

export function SimulatorRiskSummary({ simulated }: SimulatorRiskSummaryProps) {
  const importantWarnings = [
    ...simulated.criticalIssues.map((text) => ({ text, severity: "critical" as const })),
    ...simulated.warningFactors.map((text) => ({ text, severity: "warning" as const })),
  ];

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
            Modified Scenario Risk & Warnings
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Live evaluation from the ORDORA analysis engine and decision
            guards
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
              simulated.riskLevel === "Low"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : simulated.riskLevel === "Medium"
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {simulated.riskLevel} Risk
          </span>
          <RecommendationBadge
            recommendation={simulated.recommendation}
            score={simulated.overallScore}
          />
        </div>
      </div>

      {simulated.overrideApplied && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900">
          <Info size={15} className="mt-0.5 shrink-0 text-blue-600" />
          <span>
            <strong>Rule Override Active:</strong> {simulated.overrideApplied}
          </span>
        </div>
      )}

      {importantWarnings.length === 0 ? (
        <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs font-medium text-emerald-800">
          No critical blockers or warnings under the current simulated scenario.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {importantWarnings.map((item) => (
            <li
              key={item.text}
              className={`flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed ${
                item.severity === "critical"
                  ? "border-rose-200 bg-rose-50/70 text-rose-900"
                  : "border-amber-200 bg-amber-50/70 text-amber-900"
              }`}
            >
              {item.severity === "critical" ? (
                <ShieldAlert size={15} className="mt-0.5 shrink-0 text-rose-600" />
              ) : (
                <AlertTriangle
                  size={15}
                  className="mt-0.5 shrink-0 text-amber-600"
                />
              )}
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
