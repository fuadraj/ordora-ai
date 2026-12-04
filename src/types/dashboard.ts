export type OrderDecision = "Accepted" | "Negotiation Required" | "Rejected";

export type ReportingPeriodId = "q4-2026" | "nov-2026" | "oct-2026" | "sep-2026";

export interface ReportingPeriodOption {
  id: ReportingPeriodId;
  label: string;
  dateRange: string;
}

export interface KpiSummary {
  totalOrders: {
    value: number;
    change: string;
    subtitle: string;
  };
  acceptedOrders: {
    value: number;
    rate: string;
    subtitle: string;
  };
  negotiationRequired: {
    value: number;
    share: string;
    subtitle: string;
  };
  estimatedProfit: {
    value: number;
    margin: string;
    subtitle: string;
  };
}

export interface MonthlyProfitabilityPoint {
  month: string;
  shortMonth: string;
  profit: number;
  revenue: number;
  marginPercent: number;
  ordersEvaluated: number;
}

export interface DecisionDistributionItem {
  name: OrderDecision;
  value: number;
  percentage: number;
  color: string;
}

export interface OrderRecord {
  id: string;
  buyer: string;
  garmentType: string;
  quantity: number;
  deliveryDate: string;
  estimatedProfit: number;
  marginPercent: number;
  fobPriceUsd: number;
  capacityImpactPercent: number;
  decision: OrderDecision;
  aiSummary: string;
  periodId: Exclude<ReportingPeriodId, "q4-2026">;
}

export interface CapacityDepartmentMetric {
  id: "cutting" | "sewing" | "finishing" | "overall";
  label: string;
  utilizationPercent: number;
  allocatedUnits: string;
  statusLabel: "Optimal" | "High Load" | "Near Limit" | "Balanced";
}

export interface FactoryProfile {
  factoryName: string;
  location: string;
  ownerName: string;
  ownerRole: string;
  ownerInitials: string;
  linesCount: number;
  monthlyCapacityPcs: number;
}

export interface PeriodDashboardSnapshot {
  kpi: KpiSummary;
  decisionDistribution: DecisionDistributionItem[];
  capacities: CapacityDepartmentMetric[];
}
