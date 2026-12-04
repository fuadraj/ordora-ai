import {
  ArrowUpRight,
  CalendarClock,
  Layers,
  PackageCheck,
  ShieldCheck,
  X,
} from "lucide-react";
import { formatNumber, formatUsd } from "../../data/mockDashboardData";
import type { OrderRecord } from "../../types/dashboard";
import { DecisionBadge } from "./DecisionBadge";

interface OrderDetailDrawerProps {
  order: OrderRecord | null;
  onClose: () => void;
  onOpenAnalysis: () => void;
}

export function OrderDetailDrawer({
  order,
  onClose,
  onOpenAnalysis,
}: OrderDetailDrawerProps) {
  if (!order) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
              {order.id}
            </span>
            <h2
              id="order-drawer-title"
              className="mt-1 text-lg font-bold text-slate-900"
            >
              {order.buyer}
            </h2>
            <p className="text-sm text-slate-500">{order.garmentType}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close order details"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              AI Decision Status
            </span>
            <DecisionBadge decision={order.decision} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <PackageCheck size={14} className="text-blue-600" />
                Order Quantity
              </div>
              <p className="mt-1.5 text-base font-bold text-slate-900">
                {formatNumber(order.quantity)} pcs
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <CalendarClock size={14} className="text-blue-600" />
                Delivery Date
              </div>
              <p className="mt-1.5 text-base font-bold text-slate-900">
                {order.deliveryDate}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-xs text-slate-500">Estimated Profit</p>
              <p className="mt-1.5 text-base font-bold text-emerald-700">
                {formatUsd(order.estimatedProfit)}
              </p>
              <p className="text-[11px] text-slate-500">
                {order.marginPercent.toFixed(1)}% net margin
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Layers size={14} className="text-blue-600" />
                Capacity Impact
              </div>
              <p className="mt-1.5 text-base font-bold text-slate-900">
                {order.capacityImpactPercent}%
              </p>
              <p className="text-[11px] text-slate-500">
                Target FOB ${order.fobPriceUsd.toFixed(2)}/pc
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-900">
              <ShieldCheck size={17} className="text-blue-600" />
              ORDORA Decision Rationale
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {order.aiSummary}
            </p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onOpenAnalysis}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            Open Analysis Workspace
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
