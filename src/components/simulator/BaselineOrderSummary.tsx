import type { OrderAnalysisResult } from "../../types/orderAnalysis";
import { RecommendationBadge } from "./RecommendationBadge";

interface BaselineOrderSummaryProps {
  baseline: OrderAnalysisResult;
  isSubmittedOrder: boolean;
  isHistoricalOrder?: boolean;
}

export function BaselineOrderSummary({
  baseline,
  isSubmittedOrder,
  isHistoricalOrder = false,
}: BaselineOrderSummaryProps) {
  const { order, profitability } = baseline;
  const symbol = profitability.currencySymbol;

  const formatMoney = (val: number, decimals = 0) => {
    const rounded = Number(val.toFixed(decimals));
    const isNegative = rounded < 0;
    return `${isNegative ? "-" : ""}${symbol}${Math.abs(rounded).toLocaleString(
      "en-US",
      {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }
    )}`;
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 sm:text-lg">
              Baseline Order Summary
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isHistoricalOrder
                  ? "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/15"
                  : isSubmittedOrder
                    ? "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/15"
                    : "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20"
              }`}
            >
              {isHistoricalOrder
                ? "Historical Order"
                : isSubmittedOrder
                  ? "Submitted Order"
                  : "Sample Scenario"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Locked baseline reference — simulated adjustments will not overwrite
            your original order
          </p>
        </div>

        <RecommendationBadge
          recommendation={baseline.recommendation}
          score={baseline.overallScore}
        />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-medium text-slate-500">Buyer</dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">
            {order.buyerName}
          </dd>
          <dd className="mt-0.5 font-mono text-[11px] text-slate-500">
            {order.poNumber}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-medium text-slate-500">
            Product / Style
          </dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">
            {order.styleName || order.garmentType}
          </dd>
          <dd className="mt-0.5 text-[11px] text-slate-500">
            {profitability.rawQuantity.toLocaleString()}{" "}
            {order.unitOfMeasurement}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-medium text-slate-500">
            Original FOB / Unit Cost
          </dt>
          <dd className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
            {formatMoney(profitability.targetFobPerPiece, 2)} FOB
          </dd>
          <dd className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            Unit Cost: {formatMoney(profitability.estimatedUnitCost, 2)}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-medium text-slate-500">
            Original Margin & Net Profit
          </dt>
          <dd
            className={`mt-1 text-sm font-bold tabular-nums ${
              profitability.totalEstimatedNetProfit >= 0
                ? "text-emerald-700"
                : "text-rose-600"
            }`}
          >
            {formatMoney(profitability.totalEstimatedNetProfit)}
          </dd>
          <dd className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            Margin: {profitability.profitMarginPercent.toFixed(1)}%
          </dd>
        </div>
      </dl>

      {/* Transparent Unit Cost Component Breakdown */}
      <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-xs text-slate-600">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="font-semibold text-slate-700">
            Original Unit Cost Components:
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
            <span>
              Fabric:{" "}
              <strong className="text-slate-800">
                {formatMoney(profitability.fabricCostPerPiece, 2)}
              </strong>
            </span>
            <span>+</span>
            <span>
              CM:{" "}
              <strong className="text-slate-800">
                {formatMoney(profitability.cmCostPerPiece, 2)}
              </strong>
            </span>
            <span>+</span>
            <span>
              Accessories:{" "}
              <strong className="text-slate-800">
                {formatMoney(profitability.accessoriesCostPerPiece, 2)}
              </strong>
            </span>
            <span>+</span>
            <span>
              Other:{" "}
              <strong className="text-slate-800">
                {formatMoney(profitability.otherCostPerPiece, 2)}
              </strong>
              {profitability.otherCostPerPiece === 0 && !order.otherCostPerPiece.trim()
                ? " (not entered)"
                : ""}
            </span>
            <span>=</span>
            <strong className="text-slate-900">
              {formatMoney(profitability.estimatedUnitCost, 2)}/pc
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}
