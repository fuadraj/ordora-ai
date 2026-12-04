import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { OrderAnalysisResult } from "../../types/orderAnalysis";
import { RecommendationBadge } from "./RecommendationBadge";

interface ScenarioComparisonTableProps {
  baseline: OrderAnalysisResult;
  simulated: OrderAnalysisResult;
}

type DeltaDirection = "improved" | "worsened" | "neutral";

function DeltaIndicator({
  direction,
  label,
}: {
  direction: DeltaDirection;
  label: string;
}) {
  if (direction === "neutral") {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
        <Minus size={11} />
        {label}
      </span>
    );
  }

  if (direction === "improved") {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
        <ArrowUpRight size={12} />
        {label}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
      <ArrowDownRight size={12} />
      {label}
    </span>
  );
}

export function ScenarioComparisonTable({
  baseline,
  simulated,
}: ScenarioComparisonTableProps) {
  const baseProf = baseline.profitability;
  const simProf = simulated.profitability;
  const symbol = simProf.currencySymbol;

  const formatMoney = (val: number, decimals = 0) =>
    `${val < 0 ? "-" : ""}${symbol}${Math.abs(val).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;

  const orderValueDiff =
    simProf.totalEstimatedOrderValue - baseProf.totalEstimatedOrderValue;
  const unitCostDiff = simProf.estimatedUnitCost - baseProf.estimatedUnitCost;
  const marginDiff =
    simProf.profitMarginPercent - baseProf.profitMarginPercent;
  const netProfitDiff =
    simProf.totalEstimatedNetProfit - baseProf.totalEstimatedNetProfit;
  const profitPerUnitDiff = simProf.profitPerUnit - baseProf.profitPerUnit;
  const scoreDiff = simulated.overallScore - baseline.overallScore;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
        <h3 className="text-base font-bold text-slate-900 sm:text-lg">
          Scenario Comparison
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
          Side-by-side comparison of Original Scenario vs. Modified Scenario
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3 sm:px-6">Metric</th>
              <th className="px-3 py-3 text-right sm:px-5">Original Scenario</th>
              <th className="px-4 py-3 text-right sm:px-6">Modified Scenario</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
            {/* Order Value */}
            <tr>
              <td className="px-4 py-3.5 font-semibold text-slate-800 sm:px-6">
                Order Value
              </td>
              <td className="px-3 py-3.5 text-right text-slate-600 tabular-nums sm:px-5">
                {formatMoney(baseProf.totalEstimatedOrderValue)}
              </td>
              <td className="px-4 py-3.5 text-right sm:px-6">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatMoney(simProf.totalEstimatedOrderValue)}
                  </span>
                  <DeltaIndicator
                    direction={
                      Math.abs(orderValueDiff) < 1
                        ? "neutral"
                        : orderValueDiff > 0
                          ? "improved"
                          : "worsened"
                    }
                    label={
                      Math.abs(orderValueDiff) < 1
                        ? "No change"
                        : `${orderValueDiff > 0 ? "+" : ""}${formatMoney(orderValueDiff)}`
                    }
                  />
                </div>
              </td>
            </tr>

            {/* Unit Cost (lower is improved) */}
            <tr>
              <td className="px-4 py-3.5 font-semibold text-slate-800 sm:px-6">
                Unit Cost
              </td>
              <td className="px-3 py-3.5 text-right text-slate-600 tabular-nums sm:px-5">
                {formatMoney(baseProf.estimatedUnitCost, 2)}
              </td>
              <td className="px-4 py-3.5 text-right sm:px-6">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatMoney(simProf.estimatedUnitCost, 2)}
                  </span>
                  <DeltaIndicator
                    direction={
                      Math.abs(unitCostDiff) < 0.005
                        ? "neutral"
                        : unitCostDiff < 0
                          ? "improved"
                          : "worsened"
                    }
                    label={
                      Math.abs(unitCostDiff) < 0.005
                        ? "No change"
                        : `${unitCostDiff > 0 ? "+" : ""}${formatMoney(unitCostDiff, 2)}`
                    }
                  />
                </div>
              </td>
            </tr>

            {/* Profit per Unit */}
            <tr>
              <td className="px-4 py-3.5 font-semibold text-slate-800 sm:px-6">
                Profit per Unit
              </td>
              <td className="px-3 py-3.5 text-right text-slate-600 tabular-nums sm:px-5">
                {formatMoney(baseProf.profitPerUnit, 2)}
              </td>
              <td className="px-4 py-3.5 text-right sm:px-6">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatMoney(simProf.profitPerUnit, 2)}
                  </span>
                  <DeltaIndicator
                    direction={
                      Math.abs(profitPerUnitDiff) < 0.005
                        ? "neutral"
                        : profitPerUnitDiff > 0
                          ? "improved"
                          : "worsened"
                    }
                    label={
                      Math.abs(profitPerUnitDiff) < 0.005
                        ? "No change"
                        : `${profitPerUnitDiff > 0 ? "+" : ""}${formatMoney(profitPerUnitDiff, 2)}`
                    }
                  />
                </div>
              </td>
            </tr>

            {/* Profit Margin */}
            <tr>
              <td className="px-4 py-3.5 font-semibold text-slate-800 sm:px-6">
                Profit Margin
              </td>
              <td className="px-3 py-3.5 text-right text-slate-600 tabular-nums sm:px-5">
                {baseProf.profitMarginPercent.toFixed(1)}%
              </td>
              <td className="px-4 py-3.5 text-right sm:px-6">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span className="font-bold text-slate-900 tabular-nums">
                    {simProf.profitMarginPercent.toFixed(1)}%
                  </span>
                  <DeltaIndicator
                    direction={
                      Math.abs(marginDiff) < 0.05
                        ? "neutral"
                        : marginDiff > 0
                          ? "improved"
                          : "worsened"
                    }
                    label={
                      Math.abs(marginDiff) < 0.05
                        ? "No change"
                        : `${marginDiff > 0 ? "+" : ""}${marginDiff.toFixed(1)} pts`
                    }
                  />
                </div>
              </td>
            </tr>

            {/* Net Profit */}
            <tr>
              <td className="px-4 py-3.5 font-semibold text-slate-800 sm:px-6">
                Net Profit
              </td>
              <td className="px-3 py-3.5 text-right text-slate-600 tabular-nums sm:px-5">
                {formatMoney(baseProf.totalEstimatedNetProfit)}
              </td>
              <td className="px-4 py-3.5 text-right sm:px-6">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <span
                    className={`font-bold tabular-nums ${
                      simProf.totalEstimatedNetProfit >= 0
                        ? "text-emerald-700"
                        : "text-rose-600"
                    }`}
                  >
                    {formatMoney(simProf.totalEstimatedNetProfit)}
                  </span>
                  <DeltaIndicator
                    direction={
                      Math.abs(netProfitDiff) < 1
                        ? "neutral"
                        : netProfitDiff > 0
                          ? "improved"
                          : "worsened"
                    }
                    label={
                      Math.abs(netProfitDiff) < 1
                        ? "No change"
                        : `${netProfitDiff > 0 ? "+" : ""}${formatMoney(netProfitDiff)}`
                    }
                  />
                </div>
              </td>
            </tr>

            {/* Risk Level */}
            <tr>
              <td className="px-4 py-3.5 font-semibold text-slate-800 sm:px-6">
                Risk Level
              </td>
              <td className="px-3 py-3.5 text-right text-slate-600 sm:px-5">
                {baseline.riskLevel} Risk
              </td>
              <td className="px-4 py-3.5 text-right sm:px-6">
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    simulated.riskLevel === "Low"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : simulated.riskLevel === "Medium"
                        ? "border-amber-200 bg-amber-50 text-amber-700"
                        : "border-rose-200 bg-rose-50 text-rose-700"
                  }`}
                >
                  {simulated.riskLevel} Risk
                </span>
              </td>
            </tr>

            {/* Decision */}
            <tr>
              <td className="px-4 py-3.5 font-semibold text-slate-800 sm:px-6">
                Decision
              </td>
              <td className="px-3 py-3.5 text-right sm:px-5">
                <div className="inline-flex justify-end">
                  <RecommendationBadge
                    recommendation={baseline.recommendation}
                    score={baseline.overallScore}
                  />
                </div>
              </td>
              <td className="px-4 py-3.5 text-right sm:px-6">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <RecommendationBadge
                    recommendation={simulated.recommendation}
                    score={simulated.overallScore}
                  />
                  <DeltaIndicator
                    direction={
                      scoreDiff === 0
                        ? "neutral"
                        : scoreDiff > 0
                          ? "improved"
                          : "worsened"
                    }
                    label={
                      scoreDiff === 0
                        ? "Same score"
                        : `${scoreDiff > 0 ? "+" : ""}${scoreDiff} pts`
                    }
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
