import type { OrderAnalysisResult } from "../../types/orderAnalysis";
import { RecommendationBadge } from "../simulator/RecommendationBadge";

interface NegotiationOverviewCardProps {
  baseline: OrderAnalysisResult;
  isSubmittedOrder: boolean;
  isHistoricalOrder?: boolean;
}

export function NegotiationOverviewCard({
  baseline,
  isSubmittedOrder,
  isHistoricalOrder = false,
}: NegotiationOverviewCardProps) {
  const { order, profitability } = baseline;
  const symbol = profitability.currencySymbol;

  const formatMoney = (val: number, decimals = 0) =>
    `${val < 0 ? "-" : ""}${symbol}${Math.abs(val).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 sm:text-lg">
              Negotiation Overview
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
            Current order baseline evaluated via ORDORA rules engine
          </p>
        </div>

        <RecommendationBadge
          recommendation={baseline.recommendation}
          score={baseline.overallScore}
        />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 lg:col-span-2">
          <dt className="text-[11px] font-medium text-slate-500">
            Buyer & PO Number
          </dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">
            {order.buyerName}
          </dd>
          <dd className="mt-0.5 font-mono text-xs text-slate-500">
            {order.poNumber}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 lg:col-span-2">
          <dt className="text-[11px] font-medium text-slate-500">
            Product & Quantity
          </dt>
          <dd className="mt-1 text-sm font-bold text-slate-900">
            {order.styleName || order.garmentType}
          </dd>
          <dd className="mt-0.5 text-xs text-slate-500">
            {profitability.rawQuantity.toLocaleString()}{" "}
            {order.unitOfMeasurement}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-medium text-slate-500">
            Current FOB / Unit Cost
          </dt>
          <dd className="mt-1 text-sm font-bold text-slate-900 tabular-nums">
            {formatMoney(profitability.targetFobPerPiece, 2)}
          </dd>
          <dd className="mt-0.5 text-xs text-slate-500 tabular-nums">
            Cost: {formatMoney(profitability.estimatedUnitCost, 2)}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-medium text-slate-500">
            Current Margin & Profit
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
          <dd className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {profitability.profitMarginPercent.toFixed(1)}% margin
          </dd>
        </div>
      </dl>
    </section>
  );
}
