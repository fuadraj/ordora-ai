import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { OrderDetailDrawer } from "../components/dashboard/OrderDetailDrawer";
import { Sidebar } from "../components/dashboard/Sidebar";
import type { OrderRecord, ReportingPeriodId } from "../types/dashboard";
import type { DashboardOutletContext } from "./dashboardContext";

export function DashboardLayout() {
  const navigate = useNavigate();
  const [selectedPeriod, setSelectedPeriod] =
    useState<ReportingPeriodId>("q4-2026");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  const outletContext: DashboardOutletContext = {
    selectedPeriod,
    selectedOrder,
    onSelectOrder: setSelectedOrder,
  };

  return (
    <div className="h-screen overflow-hidden bg-[#f8fafc] text-slate-900">
      <Sidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex h-screen min-w-0 flex-col overflow-y-auto lg:pl-64">
        <DashboardHeader
          selectedPeriod={selectedPeriod}
          onPeriodChange={setSelectedPeriod}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet context={outletContext} />
          </div>
        </main>
      </div>

      <OrderDetailDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onOpenAnalysis={() => {
          setSelectedOrder(null);
          navigate("/dashboard/analysis");
        }}
      />
    </div>
  );
}
