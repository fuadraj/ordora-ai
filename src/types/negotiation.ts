import type { OrderAnalysisResult } from "./orderAnalysis";

export type NegotiationPriority = "High" | "Medium" | "Low";

export interface PricingStrategy {
  currencySymbol: string;
  currentFobPrice: number;
  minimumAcceptableFobPrice: number;
  recommendedTargetFobPrice: number;
  fobIncreaseNeeded: number;
  expectedMarginAtTargetPercent: number;
  expectedNetProfitAtTarget: number;
  minimumMarginFloorPercent: number;
  targetMarginGoalPercent: number;
  assumptions: string[];
}

export interface NegotiationRecommendationItem {
  id: string;
  issue: string;
  businessImpact: string;
  recommendedAction: string;
  priority: NegotiationPriority;
}

export interface OperationalTermsRecommendation {
  currentShipmentDate: string;
  recommendedShipmentDate: string;
  recommendedShipmentExtensionDays: number;
  deliverySummary: string;
  currentLines: number;
  recommendedLines: number;
  additionalLinesNeeded: number;
  productionSummary: string;
}

export interface NegotiationPlan {
  baselineAnalysis: OrderAnalysisResult;
  pricingStrategy: PricingStrategy;
  operationalTerms: OperationalTermsRecommendation;
  recommendations: NegotiationRecommendationItem[];
  targetScenarioAnalysis: OrderAnalysisResult;
  recommendedShipmentExtensionDays: number;
  emailSubject: string;
  emailDraft: string;
}
