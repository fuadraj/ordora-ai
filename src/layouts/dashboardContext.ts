import { useOutletContext } from "react-router-dom";
import type { OrderRecord, ReportingPeriodId } from "../types/dashboard";

export interface DashboardOutletContext {
  selectedPeriod: ReportingPeriodId;
  selectedOrder: OrderRecord | null;
  onSelectOrder: (order: OrderRecord) => void;
}

export function useDashboardContext() {
  return useOutletContext<DashboardOutletContext>();
}
