import { ArrowRight } from "lucide-react";
import { formatNumber, formatUsd } from "../../data/mockDashboardData";
import type { OrderRecord } from "../../types/dashboard";
import { DecisionBadge } from "./DecisionBadge";

interface RecentOrdersTableProps {
  orders: OrderRecord[];
  selectedOrderId: string | null;
  onSelectOrder: (order: OrderRecord) => void;
  onViewAll?: () => void;
  title?: string;
  subtitle?: string;
  showViewAll?: boolean;
}

export function RecentOrdersTable({
  orders,
  selectedOrderId,
  onSelectOrder,
  onViewAll,
  title = "Recent Orders",
  subtitle = "Click any order row to inspect AI feasibility notes",
  showViewAll = true,
}: RecentOrdersTableProps) {
  return (
    <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{subtitle}</p>
        </div>

        {showViewAll && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
          >
            View All
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      {/* Mobile Card Layout (< md) */}
      <div className="space-y-3 p-4 md:hidden">
        {orders.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No orders match the current filter.
          </p>
        ) : (
          orders.map((order) => {
            const isSelected = selectedOrderId === order.id;
            return (
              <button
                key={order.id}
                type="button"
                onClick={() => onSelectOrder(order)}
                aria-pressed={isSelected}
                className={`w-full rounded-xl border p-3.5 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/25 ${
                  isSelected
                    ? "border-blue-300 bg-blue-50/80"
                    : "border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {order.id}
                  </span>
                  <DecisionBadge decision={order.decision} />
                </div>

                <div className="mt-2.5">
                  <p className="text-sm font-semibold text-slate-800">
                    {order.buyer}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {order.garmentType}
                  </p>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-400">
                      Quantity
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-slate-700 tabular-nums whitespace-nowrap">
                      {formatNumber(order.quantity)} pcs
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-400">
                      Delivery
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 whitespace-nowrap">
                      {order.deliveryDate}
                    </p>
                  </div>
                  <div className="min-w-0 text-right">
                    <p className="text-[11px] font-medium text-slate-400">
                      Est. Profit
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatUsd(order.estimatedProfit)}
                    </p>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Desktop & Tablet Table Layout (>= md) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[660px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3 sm:px-6">Order ID</th>
              <th className="px-4 py-3">Buyer</th>
              <th className="px-4 py-3 text-right">Quantity</th>
              <th className="px-4 py-3">Delivery Date</th>
              <th className="px-4 py-3 text-right">Estimated Profit</th>
              <th className="px-5 py-3 sm:px-6">Decision</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-sm text-slate-500"
                >
                  No orders match the current filter.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const isSelected = selectedOrderId === order.id;
                return (
                  <tr
                    key={order.id}
                    onClick={() => onSelectOrder(order)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectOrder(order);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    className={`cursor-pointer transition-colors focus:bg-blue-50/70 focus:outline-none ${
                      isSelected
                        ? "bg-blue-50/80"
                        : "hover:bg-slate-50/90"
                    }`}
                  >
                    <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap sm:px-6">
                      <span className="font-mono text-xs sm:text-sm">
                        {order.id}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-800">
                        {order.buyer}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.garmentType}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-medium text-slate-700 tabular-nums whitespace-nowrap">
                      {formatNumber(order.quantity)} pcs
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                      {order.deliveryDate}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatUsd(order.estimatedProfit)}
                    </td>
                    <td className="px-5 py-3.5 sm:px-6">
                      <DecisionBadge decision={order.decision} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
