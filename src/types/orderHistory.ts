import type { NewOrderFormData, OrderUnit } from "./newOrder";
import type { AnalysisRecommendation } from "./orderAnalysis";

export interface OrderHistoryRecord {
  id: string;
  order: NewOrderFormData;
  submittedAtIso: string;
  buyer: string;
  poNumber: string;
  product: string;
  quantity: number;
  unitOfMeasurement: OrderUnit;
  orderValue: number;
  currencySymbol: string;
  decision: AnalysisRecommendation;
  score: number;
  submissionKey?: string;
}
