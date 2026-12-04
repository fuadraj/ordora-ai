import { History, PlusCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { OrderHistoryList } from "../components/history/OrderHistoryList";
import type { OrderHistoryRecord } from "../types/orderHistory";
import { initializeOrderHistoryWithMigration } from "../utils/orderHistoryStorage";

type DecisionFilter = "All" | "ACCEPT" | "NEGOTIATE" | "REJECT";

const FILTER_OPTIONS: DecisionFilter[] = [
  "All",
  "ACCEPT",
  "NEGOTIATE",
  "REJECT",
];

export function HistoryPage() {
  const navigate = useNavigate();
  const [records] = useState<OrderHistoryRecord[]>(() =>
    initializeOrderHistoryWithMigration()
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [decisionFilter, setDecisionFilter] = useState<DecisionFilter>("All");

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return records.filter((record) => {
      const matchesDecision =
        decisionFilter === "All" || record.decision === decisionFilter;
      const matchesQuery =
        query.length === 0 ||
        record.buyer.toLowerCase().includes(query) ||
        record.poNumber.toLowerCase().includes(query);

      return matchesDecision && matchesQuery;
    });
  }, [decisionFilter, records, searchQuery]);

  const handleViewAnalysis = (record: OrderHistoryRecord) => {
    navigate(`/dashboard/analysis?historyId=${encodeURIComponent(record.id)}`);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <History size={20} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Order History
              </h2>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/15">
                Total Submitted Orders: {records.length}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Browse past submitted buyer orders and reopen any historical
              analysis
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard/new-order")}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 sm:text-sm"
        >
          <PlusCircle size={15} />
          New Order
        </button>
      </section>

      {/* Search & Decision Filters */}
      {records.length > 0 && (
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
              placeholder="Search by buyer or PO number..."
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
      )}

      {/* Records List / Table */}
      <OrderHistoryList
        records={filteredRecords}
        totalCount={records.length}
        onViewAnalysis={handleViewAnalysis}
        onCreateNewOrder={() => navigate("/dashboard/new-order")}
      />
    </div>
  );
}
