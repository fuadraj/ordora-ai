import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { RecentOrdersTable } from "../components/dashboard/RecentOrdersTable";
import { ORDERS_DATA } from "../data/mockDashboardData";
import { useDashboardContext } from "../layouts/dashboardContext";
import type { OrderDecision } from "../types/dashboard";

type FilterOption = "All" | OrderDecision;

const FILTER_OPTIONS: FilterOption[] = [
  "All",
  "Accepted",
  "Negotiation Required",
  "Rejected",
];

export function OrdersPage() {
  const { selectedOrder, onSelectOrder } = useDashboardContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [decisionFilter, setDecisionFilter] = useState<FilterOption>("All");

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return ORDERS_DATA.filter((order) => {
      const matchesDecision =
        decisionFilter === "All" || order.decision === decisionFilter;
      const matchesQuery =
        query.length === 0 ||
        order.id.toLowerCase().includes(query) ||
        order.buyer.toLowerCase().includes(query) ||
        order.garmentType.toLowerCase().includes(query);

      return matchesDecision && matchesQuery;
    });
  }, [decisionFilter, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order ID, buyer, or style..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((option) => {
            const active = decisionFilter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setDecisionFilter(option)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </section>

      <RecentOrdersTable
        orders={filteredOrders}
        selectedOrderId={selectedOrder?.id ?? null}
        onSelectOrder={onSelectOrder}
        title="All Evaluated Orders"
        subtitle={`Showing ${filteredOrders.length} of ${ORDERS_DATA.length} buyer orders for Meghna Knitwear`}
        showViewAll={false}
      />
    </div>
  );
}
