import { TrendingUp } from "lucide-react";
import type { OrderAnalysisResult } from "../../types/orderAnalysis";
import { RecommendationBadge } from "../simulator/RecommendationBadge";

interface TargetScenarioPreviewCardProps {
  baseline: OrderAnalysisResult;
  targetScenario: OrderAnalysisResult;
  recommendedTargetFob: number;
}

export function TargetScenarioPreviewCard({
  baseline,
  targetScenario,
  recommendedTargetFob,
}: TargetScenarioPreviewCardProps) {
  const { profitability } = targetScenario;
  const symbol = profitability.currencySymbol;
  const isUnchangedFob =
    Math.abs(
      recommendedTargetFob - baseline.profitability.targetFobPerPiece
    ) < 0.009;

  const formatMoney = (val: number, decimals = 0) =>
    `${val < 0 ? "-" : ""}${symbol}${Math.abs(val).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <TrendingUp size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 sm:text-lg">
              Scenario Preview at Target FOB
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              {isUnchangedFob
                ? `Current FOB (${formatMoney(recommendedTargetFob, 2)}/pc) already meets target margin`
                : `Projected outcome if buyer accepts ${formatMoney(recommendedTargetFob, 2)}/pc FOB`}
            </p>
          </div>
        </div>

        <RecommendationBadge
          recommendation={targetScenario.recommendation}
          score={targetScenario.overallScore}
        />
      </div>

      <dl className="mt-4 divide-y divide-slate-100 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-slate-600">Order Value</dt>
          <dd className="font-bold text-slate-900 tabular-nums">
            {formatMoney(profitability.totalEstimatedOrderValue)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-slate-600">Unit Cost</dt>
          <dd className="font-semibold text-slate-800 tabular-nums">
            {formatMoney(profitability.estimatedUnitCost, 2)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-slate-600">Profit per Unit</dt>
          <dd
            className={`font-semibold tabular-nums ${
              profitability.profitPerUnit >= 0
                ? "text-emerald-700"
                : "text-rose-600"
            }`}
          >
            {formatMoney(profitability.profitPerUnit, 2)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-slate-600">Profit Margin</dt>
          <dd className="font-bold text-slate-900 tabular-nums">
            {profitability.profitMarginPercent.toFixed(1)}%
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-slate-600">Net Profit</dt>
          <dd
            className={`font-bold tabular-nums ${
              profitability.totalEstimatedNetProfit >= 0
                ? "text-emerald-700"
                : "text-rose-600"
            }`}
          >
            {formatMoney(profitability.totalEstimatedNetProfit)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3">
          <dt className="text-slate-600">Estimated Decision & Score</dt>
          <dd>
            <RecommendationBadge
              recommendation={targetScenario.recommendation}
              score={targetScenario.overallScore}
            />
          </dd>
        </div>
      </dl>

      {targetScenario.recommendation !== "ACCEPT" && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-900">
          Note: Even at target FOB, non-pricing risks (such as delivery window
          or material sourcing) keep the rule-based decision at{" "}
          <strong>{targetScenario.recommendation}</strong> until schedule or
          fabric terms are also resolved.
        </p>
      )}
    </section>
  );
}
