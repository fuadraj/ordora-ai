export type OrderUnit = "Pieces (pcs)" | "Dozens (dz)" | "Sets";

export type FabricAvailability =
  | "In Stock"
  | "Partial Stock"
  | "Mill Sourcing Required"
  | "Buyer Nominated Supplier";

export type ProductionComplexity = "Low" | "Medium" | "High";

export type OrderCurrency = "USD" | "EUR" | "GBP";

export interface SizeBreakdown {
  xs: string;
  s: string;
  m: string;
  l: string;
  xl: string;
  xxl: string;
}

export interface NewOrderFormData {
  // Section 1: Buyer & Order Information
  buyerName: string;
  buyerCountry: string;
  buyerContact: string;
  poNumber: string;
  orderDate: string;

  // Section 2: Product & Garment Details
  garmentType: string;
  styleName: string;
  productCategory: string;
  fabricComposition: string;
  gsm: string;
  sampleDescription: string;

  // Section 3: Order Quantity
  totalQuantity: string;
  sizeBreakdown: SizeBreakdown;
  unitOfMeasurement: OrderUnit;

  // Section 4: Material Requirements
  mainFabricRequirementKg: string;
  fabricAvailability: FabricAvailability;
  accessoriesAndTrims: string;
  specialMaterialRequirements: string;

  // Section 5: Production Requirements
  availableLines: string;
  requiredCapacityPerDay: string;
  estimatedEfficiencyPercent: string;
  productionComplexity: ProductionComplexity;

  // Section 6: Costing
  targetFobPrice: string;
  fabricCostPerPiece: string;
  cmCostPerPiece: string;
  accessoriesCostPerPiece: string;
  otherCostPerPiece: string;
  currency: OrderCurrency;

  // Section 7: Delivery Schedule
  requiredShipmentDate: string;
  productionStartDate: string;
  leadTimeDays: string;
}

export type NewOrderStepIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface NewOrderStepMeta {
  index: NewOrderStepIndex;
  shortTitle: string;
  title: string;
  subtitle: string;
}

export type ValidationErrors = Partial<Record<string, string>>;

export interface OrderCalculationSummary {
  quantityNum: number;
  effectivePieces: number;
  sizeBreakdownSum: number;
  sizeMatchesTotal: boolean;
  fobPriceNum: number;
  unitCostTotal: number;
  unitMargin: number;
  marginPercent: number;
  totalOrderValue: number;
  estimatedTotalProfit: number;
  calculatedLeadTimeDays: number | null;
  currencySymbol: string;
}
