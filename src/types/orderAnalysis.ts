import type {
  FabricAvailability,
  NewOrderFormData,
  OrderCurrency,
  OrderUnit,
  ProductionComplexity,
} from "./newOrder";

export type AnalysisRecommendation =
  | "ACCEPT"
  | "NEGOTIATE"
  | "REJECT"
  | "INSUFFICIENT DATA";

export type AnalysisRiskLevel = "Low" | "Medium" | "High" | "Unknown";

export type DimensionStatus = "Strong" | "Moderate" | "Weak" | "Critical";

export type AnalysisDimensionId =
  | "profitability"
  | "productionCapacity"
  | "materialAvailability"
  | "deliveryFeasibility"
  | "orderComplexity"
  | "financialRisk"
  | "overallRisk";

export interface AnalysisDimensionResult {
  id: AnalysisDimensionId;
  label: string;
  score: number;
  weightPercent: number;
  status: DimensionStatus;
  riskLevel: AnalysisRiskLevel;
  explanation: string;
  assumptions?: string[];
}

export interface ProfitabilityMetrics {
  currency: OrderCurrency;
  currencySymbol: string;
  unitOfMeasurement: OrderUnit;
  rawQuantity: number;
  normalizedPieces: number;
  targetFobPerPiece: number;
  fabricCostPerPiece: number;
  cmCostPerPiece: number;
  accessoriesCostPerPiece: number;
  otherCostPerPiece: number;
  estimatedUnitCost: number;
  profitPerUnit: number;
  profitMarginPercent: number;
  totalEstimatedOrderValue: number;
  totalEstimatedNetProfit: number;
  profitabilityStatus: "Healthy Margin" | "Thin Margin" | "Break-Even Risk" | "Loss-Making";
}

export interface ProductionFeasibilityMetrics {
  availableLines: number;
  factoryTotalLines: number;
  requiredDailyCapacity: number;
  estimatedEfficiencyPercent: number;
  productionComplexity: ProductionComplexity;
  estimatedDailyLineOutput: number;
  capacityRisk: AnalysisRiskLevel;
  requiredProductionDays: number;
  availableProductionWindowDays: number | null;
  scheduleBufferDays: number | null;
  leadTimeDays: number;
  assumptions: string[];
}

export interface MaterialReadinessMetrics {
  fabricAvailability: FabricAvailability;
  mainFabricRequirementKg: number;
  accessoriesAndTrims: string;
  specialMaterialRequirements: string;
  materialRisk: AnalysisRiskLevel;
}

export interface RecommendedAction {
  id: string;
  priority: "High" | "Medium" | "Low";
  category: "Pricing" | "Schedule" | "Materials" | "Production" | "Approval";
  title: string;
  detail: string;
}

export interface OrderAnalysisResult {
  order: NewOrderFormData;
  analyzedAt: string;
  hasInsufficientData: boolean;
  missingFields: string[];
  recommendation: AnalysisRecommendation;
  overallScore: number;
  riskLevel: AnalysisRiskLevel;
  decisionSummary: string;
  overrideApplied: string | null;
  profitability: ProfitabilityMetrics;
  production: ProductionFeasibilityMetrics;
  materials: MaterialReadinessMetrics;
  dimensions: AnalysisDimensionResult[];
  positiveFactors: string[];
  warningFactors: string[];
  criticalIssues: string[];
  recommendedActions: RecommendedAction[];
}

export interface StoredSubmittedOrder {
  order: NewOrderFormData;
  submittedAtIso: string;
}
