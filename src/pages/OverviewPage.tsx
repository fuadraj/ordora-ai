import { useNavigate } from "react-router-dom";
import { CapacityOverview } from "../components/dashboard/CapacityOverview";
import { DecisionDistributionChart } from "../components/dashboard/DecisionDistributionChart";
import { KpiCards } from "../components/dashboard/KpiCards";
import { MonthlyProfitabilityChart } from "../components/dashboard/MonthlyProfitabilityChart";
import { RecentOrdersTable } from "../components/dashboard/RecentOrdersTable";
import {
  MONTHLY_PROFITABILITY_DATA,
  ORDERS_DATA,
  PERIOD_SNAPSHOTS,
} from "../data/mockDashboardData";
import { useDashboardContext } from "../layouts/dashboardContext";

export function OverviewPage() {
  const navigate = useNavigate();
  const { selectedPeriod, selectedOrder, onSelectOrder } =
    useDashboardContext();

  const snapshot = PERIOD_SNAPSHOTS[selectedPeriod];

  const recentOrders =
    selectedPeriod === "q4-2026"
      ? ORDERS_DATA.slice(0, 5)
      : ORDERS_DATA.filter((order) => order.periodId === selectedPeriod);

  return (
    <div className="space-y-6">
      {/* C. KPI Cards */}
      <KpiCards kpi={snapshot.kpi} />

      {/* D & E. Profitability Chart + Order Decision Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <MonthlyProfitabilityChart
            data={MONTHLY_PROFITABILITY_DATA}
            selectedPeriod={selectedPeriod}
          />
        </div>
        <div className="min-w-0 lg:col-span-5 xl:col-span-4">
          <DecisionDistributionChart
            data={snapshot.decisionDistribution}
            totalOrders={snapshot.kpi.totalOrders.value}
          />
        </div>
      </div>

      {/* F & G. Recent Orders Table + Production Capacity Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <RecentOrdersTable
            orders={recentOrders}
            selectedOrderId={selectedOrder?.id ?? null}
            onSelectOrder={onSelectOrder}
            onViewAll={() => navigate("/dashboard/orders")}
          />
        </div>
        <div className="min-w-0 lg:col-span-4">
          <CapacityOverview capacities={snapshot.capacities} />
        </div>
      </div>
    </div>
  );
}
