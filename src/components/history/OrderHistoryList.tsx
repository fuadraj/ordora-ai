import { BarChart3, History, PlusCircle } from "lucide-react";
import type { OrderHistoryRecord } from "../../types/orderHistory";
import { formatSubmissionDate } from "../../utils/orderHistoryStorage";
import { RecommendationBadge } from "../simulator/RecommendationBadge";

interface OrderHistoryListProps {
  records: OrderHistoryRecord[];
  totalCount: number;
  onViewAnalysis: (record: OrderHistoryRecord) => void;
  onCreateNewOrder: () => void;
}

export function OrderHistoryList({
  records,
  totalCount,
  onViewAnalysis,
  onCreateNewOrder,
}: OrderHistoryListProps) {
  if (totalCount === 0) {
    return (
      <section className="rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <History size={24} />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-900 sm:text-lg">
          No Submitted Orders in History Yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">
          Orders submitted through the New Order Entry form are automatically
          archived here with their evaluation score and decision.
        </p>
        <button
          type="button"
          onClick={onCreateNewOrder}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 sm:text-sm"
        >
          <PlusCircle size={16} />
          Create New Order
        </button>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
        <h3 className="text-base font-bold text-slate-900 sm:text-lg">
          Submitted Order Records
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
          Showing {records.length} of {totalCount} submitted order
          {totalCount === 1 ? "" : "s"} • Decision and score reflect evaluation
          at original submission time
        </p>
      </div>

      {records.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-slate-500">
          No order history records match your search or decision filter.
        </div>
      ) : (
        <>
          {/* Mobile Card Layout (< md) */}
          <div className="space-y-3 p-4 md:hidden">
            {records.map((record) => (
              <article
                key={record.id}
                className="rounded-xl border border-slate-200/90 bg-white p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {record.poNumber}
                  </span>
                  <div className="text-right">
                    <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">
                      Decision at Submission
                    </p>
                    <RecommendationBadge
                      recommendation={record.decision}
                      score={record.score}
                    />
                  </div>
                </div>

                <div className="mt-2.5">
                  <p className="text-sm font-semibold text-slate-900">
                    {record.buyer}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {record.product}
                  </p>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-2.5 text-xs">
                  <div>
                    <p className="text-[11px] text-slate-400">Quantity</p>
                    <p className="mt-0.5 font-medium text-slate-800 tabular-nums">
                      {record.quantity.toLocaleString()}{" "}
                      {record.unitOfMeasurement}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-slate-400">Order Value</p>
                    <p className="mt-0.5 font-bold text-slate-900 tabular-nums">
                      {record.currencySymbol}
                      {record.orderValue.toLocaleString("en-US", {
                        maximumFractionDigits: 0,
                      })}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <span className="text-[11px] text-slate-500">
                    {formatSubmissionDate(record.submittedAtIso)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onViewAnalysis(record)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700"
                  >
                    <BarChart3 size={13} />
                    View Analysis
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Desktop & Tablet Table Layout (>= md) */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[780px] border-collapse text-left lg:min-w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-5 pr-3 sm:pl-6">Buyer</th>
                  <th className="px-3 py-3 whitespace-nowrap">PO Number</th>
                  <th className="min-w-[170px] px-3 py-3">Product</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Quantity</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Order Value</th>
                  <th className="px-3 py-3 whitespace-nowrap">Decision at Submission</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Score at Submission</th>
                  <th className="px-3 py-3 whitespace-nowrap">Submission Date</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap sm:pr-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {records.map((record) => (
                  <tr
                    key={record.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-semibold text-slate-900 whitespace-nowrap sm:pl-6">
                      {record.buyer}
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {record.poNumber}
                    </td>
                    <td
                      className="min-w-[170px] max-w-[230px] px-3 py-3.5 text-xs leading-snug text-slate-600 sm:text-sm"
                      title={record.product}
                    >
                      <span className="line-clamp-2">{record.product}</span>
                    </td>
                    <td className="px-3 py-3.5 text-right text-xs font-medium text-slate-700 tabular-nums whitespace-nowrap sm:text-sm">
                      {record.quantity.toLocaleString()}{" "}
                      {record.unitOfMeasurement}
                    </td>
                    <td className="px-3 py-3.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {record.currencySymbol}
                      {record.orderValue.toLocaleString("en-US", {
                        maximumFractionDigits: 0,
                      })}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <RecommendationBadge recommendation={record.decision} />
                    </td>
                    <td className="px-3 py-3.5 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {record.score}/100
                    </td>
                    <td className="px-3 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {formatSubmissionDate(record.submittedAtIso)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap sm:pr-6">
                      <button
                        type="button"
                        onClick={() => onViewAnalysis(record)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 whitespace-nowrap"
                      >
                        <BarChart3 size={13} />
                        View Analysis
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
