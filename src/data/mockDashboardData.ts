import type {
  FactoryProfile,
  MonthlyProfitabilityPoint,
  OrderRecord,
  PeriodDashboardSnapshot,
  ReportingPeriodId,
  ReportingPeriodOption,
} from "../types/dashboard";

export const FACTORY_PROFILE: FactoryProfile = {
  factoryName: "Meghna Knitwear",
  location: "Gazipur, Bangladesh",
  ownerName: "Nusrat Jahan",
  ownerRole: "Managing Director",
  ownerInitials: "NJ",
  linesCount: 18,
  monthlyCapacityPcs: 240000,
};

export const REPORTING_PERIODS: ReportingPeriodOption[] = [
  {
    id: "q4-2026",
    label: "Sep – Nov 2026 (Q4 Review)",
    dateRange: "Sep 1 – Nov 30, 2026",
  },
  {
    id: "nov-2026",
    label: "November 2026",
    dateRange: "Nov 1 – Nov 30, 2026",
  },
  {
    id: "oct-2026",
    label: "October 2026",
    dateRange: "Oct 1 – Oct 31, 2026",
  },
  {
    id: "sep-2026",
    label: "September 2026",
    dateRange: "Sep 1 – Sep 30, 2026",
  },
];

export const MONTHLY_PROFITABILITY_DATA: MonthlyProfitabilityPoint[] = [
  {
    month: "September",
    shortMonth: "Sep",
    profit: 54200,
    revenue: 342000,
    marginPercent: 15.8,
    ordersEvaluated: 14,
  },
  {
    month: "October",
    shortMonth: "Oct",
    profit: 63800,
    revenue: 389000,
    marginPercent: 16.4,
    ordersEvaluated: 16,
  },
  {
    month: "November",
    shortMonth: "Nov",
    profit: 74500,
    revenue: 428000,
    marginPercent: 17.4,
    ordersEvaluated: 18,
  },
];

export const PERIOD_SNAPSHOTS: Record<ReportingPeriodId, PeriodDashboardSnapshot> = {
  "q4-2026": {
    kpi: {
      totalOrders: {
        value: 48,
        change: "+12.5%",
        subtitle: "vs. previous quarter",
      },
      acceptedOrders: {
        value: 31,
        rate: "64.6%",
        subtitle: "Acceptance rate",
      },
      negotiationRequired: {
        value: 11,
        share: "22.9%",
        subtitle: "Margin or lead-time gap",
      },
      estimatedProfit: {
        value: 192500,
        margin: "16.6% avg margin",
        subtitle: "Across accepted & active orders",
      },
    },
    decisionDistribution: [
      {
        name: "Accepted",
        value: 31,
        percentage: 64.6,
        color: "#2563eb",
      },
      {
        name: "Negotiation Required",
        value: 11,
        percentage: 22.9,
        color: "#f59e0b",
      },
      {
        name: "Rejected",
        value: 6,
        percentage: 12.5,
        color: "#ef4444",
      },
    ],
    capacities: [
      {
        id: "cutting",
        label: "Cutting Capacity",
        utilizationPercent: 78,
        allocatedUnits: "187,200 / 240,000 pcs",
        statusLabel: "Optimal",
      },
      {
        id: "sewing",
        label: "Sewing Capacity",
        utilizationPercent: 88,
        allocatedUnits: "16 / 18 active lines",
        statusLabel: "High Load",
      },
      {
        id: "finishing",
        label: "Finishing Capacity",
        utilizationPercent: 72,
        allocatedUnits: "172,800 / 240,000 pcs",
        statusLabel: "Optimal",
      },
      {
        id: "overall",
        label: "Overall Utilization",
        utilizationPercent: 81,
        allocatedUnits: "Peak Q4 export allocation",
        statusLabel: "Balanced",
      },
    ],
  },
  "nov-2026": {
    kpi: {
      totalOrders: {
        value: 18,
        change: "+12.5%",
        subtitle: "vs. October 2026",
      },
      acceptedOrders: {
        value: 12,
        rate: "66.7%",
        subtitle: "Acceptance rate",
      },
      negotiationRequired: {
        value: 4,
        share: "22.2%",
        subtitle: "FOB counter-offer open",
      },
      estimatedProfit: {
        value: 74500,
        margin: "17.4% avg margin",
        subtitle: "Projected November net",
      },
    },
    decisionDistribution: [
      {
        name: "Accepted",
        value: 12,
        percentage: 66.7,
        color: "#2563eb",
      },
      {
        name: "Negotiation Required",
        value: 4,
        percentage: 22.2,
        color: "#f59e0b",
      },
      {
        name: "Rejected",
        value: 2,
        percentage: 11.1,
        color: "#ef4444",
      },
    ],
    capacities: [
      {
        id: "cutting",
        label: "Cutting Capacity",
        utilizationPercent: 82,
        allocatedUnits: "196,800 / 240,000 pcs",
        statusLabel: "Optimal",
      },
      {
        id: "sewing",
        label: "Sewing Capacity",
        utilizationPercent: 91,
        allocatedUnits: "17 / 18 active lines",
        statusLabel: "Near Limit",
      },
      {
        id: "finishing",
        label: "Finishing Capacity",
        utilizationPercent: 76,
        allocatedUnits: "182,400 / 240,000 pcs",
        statusLabel: "Optimal",
      },
      {
        id: "overall",
        label: "Overall Utilization",
        utilizationPercent: 84,
        allocatedUnits: "High seasonal knitwear load",
        statusLabel: "High Load",
      },
    ],
  },
  "oct-2026": {
    kpi: {
      totalOrders: {
        value: 16,
        change: "+14.3%",
        subtitle: "vs. September 2026",
      },
      acceptedOrders: {
        value: 10,
        rate: "62.5%",
        subtitle: "Acceptance rate",
      },
      negotiationRequired: {
        value: 4,
        share: "25.0%",
        subtitle: "Yarn cost adjustment",
      },
      estimatedProfit: {
        value: 63800,
        margin: "16.4% avg margin",
        subtitle: "Confirmed October net",
      },
    },
    decisionDistribution: [
      {
        name: "Accepted",
        value: 10,
        percentage: 62.5,
        color: "#2563eb",
      },
      {
        name: "Negotiation Required",
        value: 4,
        percentage: 25.0,
        color: "#f59e0b",
      },
      {
        name: "Rejected",
        value: 2,
        percentage: 12.5,
        color: "#ef4444",
      },
    ],
    capacities: [
      {
        id: "cutting",
        label: "Cutting Capacity",
        utilizationPercent: 76,
        allocatedUnits: "182,400 / 240,000 pcs",
        statusLabel: "Optimal",
      },
      {
        id: "sewing",
        label: "Sewing Capacity",
        utilizationPercent: 86,
        allocatedUnits: "15.5 / 18 active lines",
        statusLabel: "High Load",
      },
      {
        id: "finishing",
        label: "Finishing Capacity",
        utilizationPercent: 71,
        allocatedUnits: "170,400 / 240,000 pcs",
        statusLabel: "Optimal",
      },
      {
        id: "overall",
        label: "Overall Utilization",
        utilizationPercent: 79,
        allocatedUnits: "Steady export schedule",
        statusLabel: "Balanced",
      },
    ],
  },
  "sep-2026": {
    kpi: {
      totalOrders: {
        value: 14,
        change: "+7.7%",
        subtitle: "vs. August 2026",
      },
      acceptedOrders: {
        value: 9,
        rate: "64.3%",
        subtitle: "Acceptance rate",
      },
      negotiationRequired: {
        value: 3,
        share: "21.4%",
        subtitle: "Delivery window tight",
      },
      estimatedProfit: {
        value: 54200,
        margin: "15.8% avg margin",
        subtitle: "Confirmed September net",
      },
    },
    decisionDistribution: [
      {
        name: "Accepted",
        value: 9,
        percentage: 64.3,
        color: "#2563eb",
      },
      {
        name: "Negotiation Required",
        value: 3,
        percentage: 21.4,
        color: "#f59e0b",
      },
      {
        name: "Rejected",
        value: 2,
        percentage: 14.3,
        color: "#ef4444",
      },
    ],
    capacities: [
      {
        id: "cutting",
        label: "Cutting Capacity",
        utilizationPercent: 71,
        allocatedUnits: "170,400 / 240,000 pcs",
        statusLabel: "Optimal",
      },
      {
        id: "sewing",
        label: "Sewing Capacity",
        utilizationPercent: 80,
        allocatedUnits: "14.5 / 18 active lines",
        statusLabel: "Balanced",
      },
      {
        id: "finishing",
        label: "Finishing Capacity",
        utilizationPercent: 68,
        allocatedUnits: "163,200 / 240,000 pcs",
        statusLabel: "Optimal",
      },
      {
        id: "overall",
        label: "Overall Utilization",
        utilizationPercent: 74,
        allocatedUnits: "Early autumn ramp-up",
        statusLabel: "Balanced",
      },
    ],
  },
};

export const ORDERS_DATA: OrderRecord[] = [
  {
    id: "ORD-2026-1108",
    buyer: "H&M Conscious",
    garmentType: "Organic Cotton Crewneck Tee",
    quantity: 32000,
    deliveryDate: "Dec 28, 2026",
    estimatedProfit: 18450,
    marginPercent: 18.2,
    fobPriceUsd: 3.85,
    capacityImpactPercent: 13.3,
    decision: "Accepted",
    aiSummary:
      "Strong CM margin at $3.85 FOB with 45-day knit fabric lead time comfortably absorbed across Lines 3–6.",
    periodId: "nov-2026",
  },
  {
    id: "ORD-2026-1105",
    buyer: "Zara Knitwear",
    garmentType: "Heavyweight French Terry Hoodie",
    quantity: 18500,
    deliveryDate: "Dec 22, 2026",
    estimatedProfit: 11200,
    marginPercent: 11.4,
    fobPriceUsd: 6.4,
    capacityImpactPercent: 10.8,
    decision: "Negotiation Required",
    aiSummary:
      "Sewing line utilization peaks at 91% in Week 3. Recommend negotiating +$0.35/pc FOB or 7-day shipment extension.",
    periodId: "nov-2026",
  },
  {
    id: "ORD-2026-1102",
    buyer: "Uniqlo Global",
    garmentType: "Pima Jersey Polo Shirt",
    quantity: 40000,
    deliveryDate: "Jan 10, 2027",
    estimatedProfit: 24900,
    marginPercent: 19.6,
    fobPriceUsd: 4.95,
    capacityImpactPercent: 16.7,
    decision: "Accepted",
    aiSummary:
      "High-volume repeat style with low defect risk and optimal yarn dye batch alignment in Gazipur unit.",
    periodId: "nov-2026",
  },
  {
    id: "ORD-2026-1096",
    buyer: "Primark Sourcing",
    garmentType: "Basic Ribbed Tank Top",
    quantity: 28000,
    deliveryDate: "Dec 16, 2026",
    estimatedProfit: 3100,
    marginPercent: 5.2,
    fobPriceUsd: 2.1,
    capacityImpactPercent: 11.7,
    decision: "Rejected",
    aiSummary:
      "Target FOB falls below break-even CM threshold under overtime tariff; displaces higher-margin knit orders.",
    periodId: "nov-2026",
  },
  {
    id: "ORD-2026-1089",
    buyer: "Marks & Spencer",
    garmentType: "Combed Cotton Sweatshirt",
    quantity: 22000,
    deliveryDate: "Dec 30, 2026",
    estimatedProfit: 15800,
    marginPercent: 16.9,
    fobPriceUsd: 5.75,
    capacityImpactPercent: 9.5,
    decision: "Accepted",
    aiSummary:
      "Finishing and packing lines have immediate availability. Approved within target profitability band.",
    periodId: "oct-2026",
  },
  {
    id: "ORD-2026-1083",
    buyer: "C&A Europe",
    garmentType: "Kids Fleece Jogger Set",
    quantity: 16500,
    deliveryDate: "Dec 24, 2026",
    estimatedProfit: 8400,
    marginPercent: 12.1,
    fobPriceUsd: 5.1,
    capacityImpactPercent: 7.4,
    decision: "Negotiation Required",
    aiSummary:
      "Trims and drawcord compliance testing adds 5 days to critical path. Counter-propose Ex-Factory Dec 30.",
    periodId: "oct-2026",
  },
  {
    id: "ORD-2026-1074",
    buyer: "Next Sourcing",
    garmentType: "Interlock Knit Cardigan",
    quantity: 19000,
    deliveryDate: "Jan 05, 2027",
    estimatedProfit: 14650,
    marginPercent: 17.8,
    fobPriceUsd: 6.15,
    capacityImpactPercent: 8.6,
    decision: "Accepted",
    aiSummary:
      "Healthy gross margin with locked-in cotton yarn pricing from local spinning partner.",
    periodId: "sep-2026",
  },
  {
    id: "ORD-2026-1068",
    buyer: "Gap Inc.",
    garmentType: "Slub Jersey Henley Tee",
    quantity: 15000,
    deliveryDate: "Dec 19, 2026",
    estimatedProfit: 2250,
    marginPercent: 4.8,
    fobPriceUsd: 3.05,
    capacityImpactPercent: 6.9,
    decision: "Rejected",
    aiSummary:
      "Air-freight penalty clause and tight 28-day lead time create unacceptable margin erosion risk.",
    periodId: "sep-2026",
  },
];

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("en-US").format(num);
}
