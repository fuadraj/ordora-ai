import { DollarSign, Factory, Info } from "lucide-react";
import type {
  MaterialReadinessMetrics,
  ProductionFeasibilityMetrics,
  ProfitabilityMetrics,
} from "../../types/orderAnalysis";

interface AnalysisFeasibilityAndFinancialsProps {
  production: ProductionFeasibilityMetrics;
  materials: MaterialReadinessMetrics;
  profitability: ProfitabilityMetrics;
}

export function AnalysisFeasibilityAndFinancials({
  production,
  materials,
  profitability,
}: AnalysisFeasibilityAndFinancialsProps) {
  const symbol = profitability.currencySymbol;
  const fob = Math.max(0.01, profitability.targetFobPerPiece);

  const fabricPct = Math.min(100, (profitability.fabricCostPerPiece / fob) * 100);
  const cmPct = Math.min(100, (profitability.cmCostPerPiece / fob) * 100);
  const accOtherPct = Math.min(
    100,
    ((profitability.accessoriesCostPerPiece + profitability.otherCostPerPiece) /
      fob) *
      100
  );
  const marginPct =
    profitability.profitPerUnit > 0
      ? Math.max(0, Math.min(100, (profitability.profitPerUnit / fob) * 100))
      : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Section 5: Production Feasibility */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-6">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 sm:text-lg">
              Production & Material Feasibility
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Line allocation, daily output, and schedule readiness
            </p>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Factory size={18} />
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <dt className="text-[11px] font-medium text-slate-500">
              Production Lines
            </dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">
              {production.availableLines} / {production.factoryTotalLines}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <dt className="text-[11px] font-medium text-slate-500">
              Required Capacity
            </dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">
              {production.requiredDailyCapacity.toLocaleString()} pcs/day
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <dt className="text-[11px] font-medium text-slate-500">
              Est. Efficiency
            </dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">
              {production.estimatedEfficiencyPercent}%
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <dt className="text-[11px] font-medium text-slate-500">
              Complexity
            </dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">
              {production.productionComplexity}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <dt className="text-[11px] font-medium text-slate-500">
              Capacity Risk
            </dt>
            <dd
              className={`mt-1 text-sm font-bold ${
                production.capacityRisk === "Low"
                  ? "text-emerald-700"
                  : production.capacityRisk === "Medium"
                    ? "text-amber-700"
                    : "text-rose-700"
              }`}
            >
              {production.capacityRisk}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <dt className="text-[11px] font-medium text-slate-500">
              Fabric Readiness
            </dt>
            <dd className="mt-1 text-sm font-bold text-slate-900">
              {materials.fabricAvailability}
            </dd>
          </div>
        </dl>

        {/* Schedule math summary */}
        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-xs text-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Est. Production Days:{" "}
              <strong className="text-slate-900">
                {production.requiredProductionDays} days
              </strong>
            </span>
            <span>
              Available Window:{" "}
              <strong className="text-slate-900">
                {production.availableProductionWindowDays !== null
                  ? `${production.availableProductionWindowDays} days`
                  : "—"}
              </strong>
            </span>
            <span>
              Buffer:{" "}
              <strong
                className={
                  production.scheduleBufferDays !== null &&
                  production.scheduleBufferDays < 0
                    ? "text-rose-700"
                    : "text-emerald-700"
                }
              >
                {production.scheduleBufferDays !== null
                  ? `${production.scheduleBufferDays} days`
                  : "—"}
              </strong>
            </span>
          </div>
        </div>

        {/* Prototype Assumptions */}
        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900">
            <Info size={14} className="text-blue-600" />
            Factory Capacity Assumptions
          </div>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600">
            {production.assumptions.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 6: Financial Breakdown */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-6">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 sm:text-lg">
              Financial & Unit Cost Breakdown
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              FOB pricing vs. unit production cost ({profitability.currency})
            </p>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <DollarSign size={18} />
          </div>
        </div>

        {/* Stacked FOB composition bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Unit Cost vs. Margin Share of FOB</span>
            <span className="font-semibold text-slate-900">
              FOB {symbol}
              {profitability.targetFobPerPiece.toFixed(2)}/pc
            </span>
          </div>
          <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-blue-600"
              style={{ width: `${fabricPct}%` }}
              title="Fabric cost"
            />
            <div
              className="bg-indigo-500"
              style={{ width: `${cmPct}%` }}
              title="CM cost"
            />
            <div
              className="bg-amber-400"
              style={{ width: `${accOtherPct}%` }}
              title="Accessories & Other"
            />
            <div
              className="bg-emerald-500"
              style={{ width: `${marginPct}%` }}
              title="Profit margin"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Fabric
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              CM
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Accessories & Other
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Unit Profit
            </span>
          </div>
        </div>

        <div className="mt-5 divide-y divide-slate-100 text-sm">
          {[
            {
              label: "Target FOB Price",
              value: `${symbol}${profitability.targetFobPerPiece.toFixed(2)}`,
              emphasis: "font-bold text-slate-900",
            },
            {
              label: "Fabric Cost / Piece",
              value: `${symbol}${profitability.fabricCostPerPiece.toFixed(2)}`,
              emphasis: "text-slate-700",
            },
            {
              label: "CM Cost / Piece",
              value: `${symbol}${profitability.cmCostPerPiece.toFixed(2)}`,
              emphasis: "text-slate-700",
            },
            {
              label: "Accessories Cost / Piece",
              value: `${symbol}${profitability.accessoriesCostPerPiece.toFixed(2)}`,
              emphasis: "text-slate-700",
            },
            {
              label: "Other Estimated Costs / Piece",
              value: `${symbol}${profitability.otherCostPerPiece.toFixed(2)}`,
              emphasis: "text-slate-700",
            },
            {
              label: "Estimated Unit Cost",
              value: `${symbol}${profitability.estimatedUnitCost.toFixed(2)}`,
              emphasis: "font-semibold text-slate-900",
            },
            {
              label: "Profit per Unit",
              value: `${profitability.profitPerUnit < 0 ? "-" : ""}${symbol}${Math.abs(
                profitability.profitPerUnit
              ).toFixed(2)}`,
              emphasis:
                profitability.profitPerUnit >= 0
                  ? "font-bold text-emerald-700"
                  : "font-bold text-rose-600",
            },
            {
              label: "Total Estimated Profit",
              value: `${profitability.totalEstimatedNetProfit < 0 ? "-" : ""}${symbol}${Math.abs(
                profitability.totalEstimatedNetProfit
              ).toLocaleString("en-US", { maximumFractionDigits: 0 })} (${profitability.profitMarginPercent.toFixed(1)}%)`,
              emphasis:
                profitability.totalEstimatedNetProfit >= 0
                  ? "font-bold text-emerald-700"
                  : "font-bold text-rose-600",
            },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <span className="text-xs text-slate-600 sm:text-sm">
                {row.label}
              </span>
              <span className={`text-xs tabular-nums sm:text-sm ${row.emphasis}`}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
