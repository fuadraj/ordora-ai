import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  DollarSign,
  Info,
  Percent,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  XCircle,
} from "lucide-react";
import type {
  AnalysisRecommendation,
  AnalysisRiskLevel,
  OrderAnalysisResult,
} from "../../types/orderAnalysis";

interface AnalysisHeaderAndDecisionProps {
  result: OrderAnalysisResult;
  isSubmittedOrder: boolean;
  isHistoricalOrder?: boolean;
  isReanalyzing: boolean;
  onReanalyze: () => void;
  onReturnToForm: () => void;
  onBackToHistory?: () => void;
  onLoadSamplePreview?: () => void;
  onRestoreSubmitted?: () => void;
  hasStoredSubmittedOrder?: boolean;
}

const RECOMMENDATION_STYLES: Record<
  AnalysisRecommendation,
  {
    banner: string;
    badge: string;
    bar: string;
    icon: typeof CheckCircle2;
  }
> = {
  ACCEPT: {
    banner: "border-emerald-200 bg-emerald-50/70",
    badge: "bg-emerald-600 text-white",
    bar: "bg-emerald-600",
    icon: CheckCircle2,
  },
  NEGOTIATE: {
    banner: "border-amber-200 bg-amber-50/70",
    badge: "bg-amber-500 text-white",
    bar: "bg-amber-500",
    icon: AlertTriangle,
  },
  REJECT: {
    banner: "border-rose-200 bg-rose-50/70",
    badge: "bg-rose-600 text-white",
    bar: "bg-rose-600",
    icon: XCircle,
  },
  "INSUFFICIENT DATA": {
    banner: "border-slate-300 bg-slate-100/80",
    badge: "bg-slate-700 text-white",
    bar: "bg-slate-500",
    icon: ShieldAlert,
  },
};

function getRiskBadgeStyle(risk: AnalysisRiskLevel): string {
  switch (risk) {
    case "Low":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Medium":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "High":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "Unknown":
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function AnalysisHeaderAndDecision({
  result,
  isSubmittedOrder,
  isHistoricalOrder = false,
  isReanalyzing,
  onReanalyze,
  onReturnToForm,
  onBackToHistory,
  onLoadSamplePreview,
  onRestoreSubmitted,
  hasStoredSubmittedOrder = false,
}: AnalysisHeaderAndDecisionProps) {
  const { order, profitability, production } = result;
  const style = RECOMMENDATION_STYLES[result.recommendation];
  const DecisionIcon = style.icon;
  const symbol = profitability.currencySymbol;

  return (
    <div className="space-y-5">
      {/* Section 1: Analysis Header */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-800">
                {order.poNumber.trim() || "PO Pending"}
              </span>
              {isHistoricalOrder ? (
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                  Historical Order Analysis
                </span>
              ) : isSubmittedOrder ? (
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/15">
                  Submitted Order Analysis
                </span>
              ) : (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20">
                  Sample Analysis (No Submitted Order Found)
                </span>
              )}
            </div>

            <h2 className="mt-2.5 text-lg font-bold text-slate-900 sm:text-xl">
              {order.buyerName.trim() || "Unspecified Buyer"} —{" "}
              {order.styleName.trim() || order.garmentType || "Unnamed Style"}
            </h2>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 sm:text-sm">
              <span>
                Quantity:{" "}
                <strong className="font-semibold text-slate-800">
                  {profitability.rawQuantity > 0
                    ? `${profitability.rawQuantity.toLocaleString()} ${order.unitOfMeasurement}`
                    : "Not specified"}
                </strong>
              </span>
              {order.buyerCountry.trim() && (
                <span>Market: {order.buyerCountry}</span>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock size={13} className="text-slate-400" />
                Analyzed: {result.analyzedAt}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isHistoricalOrder && onBackToHistory && (
              <button
                type="button"
                onClick={onBackToHistory}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 sm:text-sm"
              >
                <ArrowLeft size={15} />
                Back to History
              </button>
            )}

            {!isHistoricalOrder && isSubmittedOrder && onLoadSamplePreview && (
              <button
                type="button"
                onClick={onLoadSamplePreview}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                Preview Sample
              </button>
            )}

            {!isHistoricalOrder &&
              !isSubmittedOrder &&
              hasStoredSubmittedOrder &&
              onRestoreSubmitted && (
                <button
                  type="button"
                  onClick={onRestoreSubmitted}
                  className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  View Submitted Order
                </button>
              )}

            <button
              type="button"
              onClick={onReturnToForm}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            >
              <ArrowLeft size={15} />
              Return to Order Form
            </button>

            <button
              type="button"
              onClick={onReanalyze}
              disabled={isReanalyzing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-70 sm:text-sm"
            >
              <RefreshCw
                size={15}
                className={isReanalyzing ? "animate-spin" : ""}
              />
              {isReanalyzing ? "Analyzing..." : "Re-analyze"}
            </button>
          </div>
        </div>
      </section>

      {/* Section 2: Final Decision Panel */}
      <section
        className={`rounded-2xl border p-5 shadow-xs sm:p-6 ${style.banner}`}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-bold tracking-wide shadow-xs ${style.badge}`}
              >
                <DecisionIcon size={17} />
                {result.recommendation}
              </span>

              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${getRiskBadgeStyle(
                  result.riskLevel
                )}`}
              >
                {result.riskLevel === "Unknown"
                  ? "Risk: Unknown"
                  : `${result.riskLevel} Risk`}
              </span>

              {result.overrideApplied && (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                  <Info size={12} className="text-blue-600" />
                  Rule Override Active
                </span>
              )}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-800">
              {result.decisionSummary}
            </p>

            {result.overrideApplied && (
              <p className="mt-2 text-xs font-medium text-slate-600">
                Override note: {result.overrideApplied}
              </p>
            )}

            <p className="mt-2 text-[11px] text-slate-500">
              Prototype rule thresholds: 75–100 ACCEPT • 50–74 NEGOTIATE • 0–49
              REJECT (subject to negative-profit, schedule-feasibility, and
              missing-data guards).
            </p>
          </div>

          <div className="w-full shrink-0 rounded-xl border border-white/80 bg-white/90 p-4 shadow-xs lg:w-56">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Overall Score
              </span>
              <span className="text-2xl font-bold text-slate-900 tabular-nums">
                {result.hasInsufficientData ? "—" : `${result.overallScore}`}
                <span className="text-sm font-medium text-slate-400">/100</span>
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                style={{
                  width: `${result.hasInsufficientData ? 0 : result.overallScore}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: KPI Cards */}
      <section
        aria-label="Order Analysis Metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Estimated Order Value
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                {symbol}
                {profitability.totalEstimatedOrderValue.toLocaleString("en-US", {
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <DollarSign size={19} />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {profitability.normalizedPieces.toLocaleString()} pcs @ {symbol}
            {profitability.targetFobPerPiece.toFixed(2)} FOB
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Estimated Net Profit
              </p>
              <p
                className={`mt-2 text-2xl font-bold tabular-nums ${
                  profitability.totalEstimatedNetProfit >= 0
                    ? "text-emerald-700"
                    : "text-rose-600"
                }`}
              >
                {profitability.totalEstimatedNetProfit < 0 ? "-" : ""}
                {symbol}
                {Math.abs(profitability.totalEstimatedNetProfit).toLocaleString(
                  "en-US",
                  { maximumFractionDigits: 0 }
                )}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp size={19} />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Status: {profitability.profitabilityStatus}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Profit Margin
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                {profitability.profitMarginPercent.toFixed(1)}%
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Percent size={19} />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {symbol}
            {profitability.profitPerUnit.toFixed(2)} profit / unit
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Required Lead Time
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
                {production.leadTimeDays > 0
                  ? `${production.leadTimeDays} days`
                  : "—"}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <CalendarClock size={19} />
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Shipment: {order.requiredShipmentDate || "Not set"}
          </p>
        </article>
      </section>
    </div>
  );
}
