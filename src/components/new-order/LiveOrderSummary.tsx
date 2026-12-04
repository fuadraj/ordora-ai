import {
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  Factory,
  Package,
} from "lucide-react";
import { NEW_ORDER_STEPS } from "../../data/newOrderOptions";
import type { NewOrderFormData, NewOrderStepIndex } from "../../types/newOrder";
import {
  calculateOrderSummary,
  getShortUnitLabel,
} from "../../utils/newOrderValidation";

interface LiveOrderSummaryProps {
  data: NewOrderFormData;
  completedSteps: Set<NewOrderStepIndex>;
  lastSavedAt: string | null;
}

export function LiveOrderSummary({
  data,
  completedSteps,
  lastSavedAt,
}: LiveOrderSummaryProps) {
  const summary = calculateOrderSummary(data);
  const symbol = summary.currencySymbol;
  const shortUnit = getShortUnitLabel(data.unitOfMeasurement);

  const formatMoney = (val: number, decimals = 0) =>
    `${symbol}${val.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;

  return (
    <aside className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:sticky lg:top-24">
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Live Order Summary
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Updates automatically as you enter details
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <ClipboardCheck size={18} />
        </div>
      </div>

      {lastSavedAt && (
        <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-medium text-emerald-800">
          Draft saved locally at {lastSavedAt}
        </div>
      )}

      <div className="mt-4 space-y-4">
        {/* Buyer & PO */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Buyer & PO Reference
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            {data.buyerName.trim() || "Buyer not specified"}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {data.poNumber.trim() ? `PO: ${data.poNumber}` : "PO pending"}
            {data.buyerCountry.trim() ? ` • ${data.buyerCountry}` : ""}
          </p>
        </div>

        {/* Garment & Quantity */}
        <div className="space-y-2.5 text-xs">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Package size={14} className="text-blue-600" />
              Style
            </span>
            <span className="text-right font-semibold text-slate-800">
              {data.styleName.trim() || data.garmentType || "—"}
              {data.gsm.trim() ? ` (${data.gsm} GSM)` : ""}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <span className="text-slate-500">Quantity</span>
            <span className="text-right font-semibold text-slate-900 tabular-nums">
              {summary.quantityNum > 0
                ? `${summary.quantityNum.toLocaleString()} ${data.unitOfMeasurement}`
                : "—"}
              {summary.quantityNum > 0 &&
                data.unitOfMeasurement === "Dozens (dz)" && (
                  <span className="block text-[11px] font-normal text-slate-500">
                    = {summary.effectivePieces.toLocaleString()} pcs
                  </span>
                )}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <span className="text-slate-500">Size Breakdown Sum</span>
            <span
              className={`text-right font-semibold tabular-nums ${
                summary.sizeBreakdownSum === 0
                  ? "text-slate-400"
                  : summary.sizeMatchesTotal
                    ? "text-emerald-700"
                    : "text-amber-600"
              }`}
            >
              {summary.sizeBreakdownSum > 0
                ? `${summary.sizeBreakdownSum.toLocaleString()} ${shortUnit}`
                : "—"}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Factory size={14} className="text-blue-600" />
              Lines / Complexity
            </span>
            <span className="text-right font-semibold text-slate-800">
              {data.availableLines.trim()
                ? `${data.availableLines} lines • ${data.productionComplexity}`
                : data.productionComplexity}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Calendar size={14} className="text-blue-600" />
              Shipment / Lead Time
            </span>
            <span className="text-right font-semibold text-slate-800">
              {data.requiredShipmentDate || "—"}
              {data.leadTimeDays.trim() ? ` (${data.leadTimeDays}d)` : ""}
            </span>
          </div>
        </div>

        {/* Financial Snapshot */}
        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
            <DollarSign size={13} />
            Costing Snapshot ({data.currency})
          </div>

          <div className="mt-2.5 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Target FOB / pc</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {summary.fobPriceNum > 0
                  ? formatMoney(summary.fobPriceNum, 2)
                  : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Est. Unit Cost</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {summary.unitCostTotal > 0
                  ? formatMoney(summary.unitCostTotal, 2)
                  : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-blue-100 pt-1.5">
              <span className="font-medium text-slate-700">Est. Order Value</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {summary.totalOrderValue > 0
                  ? formatMoney(summary.totalOrderValue)
                  : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-700">Est. Net Profit</span>
              <span
                className={`font-bold tabular-nums ${
                  summary.estimatedTotalProfit >= 0
                    ? "text-emerald-700"
                    : "text-rose-600"
                }`}
              >
                {summary.quantityNum > 0 && summary.fobPriceNum > 0
                  ? `${formatMoney(summary.estimatedTotalProfit)} (${summary.marginPercent.toFixed(1)}%)`
                  : "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Section Readiness */}
        <div className="border-t border-slate-100 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Section Progress
          </p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {NEW_ORDER_STEPS.slice(0, 7).map((step) => {
              const done = completedSteps.has(step.index);
              return (
                <div
                  key={step.index}
                  className="flex items-center gap-1.5 text-xs text-slate-600"
                >
                  <CheckCircle2
                    size={13}
                    className={
                      done ? "shrink-0 text-emerald-600" : "shrink-0 text-slate-300"
                    }
                  />
                  <span className="truncate">{step.shortTitle}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
