import type {
  FabricAvailability,
  NewOrderFormData,
  NewOrderStepMeta,
  OrderCurrency,
  OrderUnit,
  ProductionComplexity,
} from "../types/newOrder";

export const NEW_ORDER_STEPS: NewOrderStepMeta[] = [
  {
    index: 0,
    shortTitle: "Buyer",
    title: "Buyer & Order Information",
    subtitle: "Identify buyer details, purchase order reference, and order date.",
  },
  {
    index: 1,
    shortTitle: "Product",
    title: "Product & Garment Details",
    subtitle: "Specify garment style, category, fabric blend, and GSM weight.",
  },
  {
    index: 2,
    shortTitle: "Quantity",
    title: "Order Quantity",
    subtitle: "Enter total order volume, measurement unit, and size distribution.",
  },
  {
    index: 3,
    shortTitle: "Materials",
    title: "Material Requirements",
    subtitle: "Capture fabric consumption, mill stock readiness, and trim specs.",
  },
  {
    index: 4,
    shortTitle: "Production",
    title: "Production Requirements",
    subtitle: "Map line availability, daily output target, and complexity.",
  },
  {
    index: 5,
    shortTitle: "Costing",
    title: "Costing",
    subtitle: "Enter buyer target FOB and estimated unit production costs.",
  },
  {
    index: 6,
    shortTitle: "Schedule",
    title: "Delivery Schedule",
    subtitle: "Set production start, required Ex-Factory shipment, and lead time.",
  },
  {
    index: 7,
    shortTitle: "Review",
    title: "Review Order",
    subtitle: "Verify all order inputs before submitting to your local workspace.",
  },
];

export const GARMENT_TYPES: string[] = [
  "Crewneck T-Shirt",
  "Polo Shirt",
  "French Terry Hoodie",
  "Combed Sweatshirt",
  "Fleece Jogger",
  "Interlock Cardigan",
  "Ribbed Tank Top",
  "Kids Knit Set",
];

export const PRODUCT_CATEGORIES: string[] = [
  "Men's Knitwear Tops",
  "Women's Knitwear Tops",
  "Fleece & Outerwear",
  "Bottoms & Loungewear",
  "Kids & Infant Wear",
];

export const ORDER_UNITS: OrderUnit[] = ["Pieces (pcs)", "Dozens (dz)", "Sets"];

export const FABRIC_AVAILABILITY_OPTIONS: FabricAvailability[] = [
  "In Stock",
  "Partial Stock",
  "Mill Sourcing Required",
  "Buyer Nominated Supplier",
];

export const PRODUCTION_COMPLEXITY_OPTIONS: ProductionComplexity[] = [
  "Low",
  "Medium",
  "High",
];

export const ORDER_CURRENCIES: OrderCurrency[] = ["USD", "EUR", "GBP"];

export const CURRENCY_SYMBOLS: Record<OrderCurrency, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
};

export const INITIAL_NEW_ORDER_DATA: NewOrderFormData = {
  buyerName: "",
  buyerCountry: "",
  buyerContact: "",
  poNumber: "",
  orderDate: "2026-12-04",

  garmentType: "",
  styleName: "",
  productCategory: "",
  fabricComposition: "",
  gsm: "",
  sampleDescription: "",

  totalQuantity: "",
  sizeBreakdown: {
    xs: "",
    s: "",
    m: "",
    l: "",
    xl: "",
    xxl: "",
  },
  unitOfMeasurement: "Pieces (pcs)",

  mainFabricRequirementKg: "",
  fabricAvailability: "In Stock",
  accessoriesAndTrims: "",
  specialMaterialRequirements: "",

  availableLines: "",
  requiredCapacityPerDay: "",
  estimatedEfficiencyPercent: "",
  productionComplexity: "Medium",

  targetFobPrice: "",
  fabricCostPerPiece: "",
  cmCostPerPiece: "",
  accessoriesCostPerPiece: "",
  otherCostPerPiece: "",
  currency: "USD",

  requiredShipmentDate: "",
  productionStartDate: "",
  leadTimeDays: "",
};

export const SAMPLE_NEW_ORDER_DATA: NewOrderFormData = {
  buyerName: "H&M Conscious",
  buyerCountry: "Sweden",
  buyerContact: "Astrid Lindqvist (astrid.l@hm-sourcing.example)",
  poNumber: "PO-HM-2026-8841",
  orderDate: "2026-12-04",

  garmentType: "Crewneck T-Shirt",
  styleName: "Nordic Organic Relaxed Tee",
  productCategory: "Men's Knitwear Tops",
  fabricComposition: "100% GOTS Organic Combed Cotton Single Jersey",
  gsm: "180",
  sampleDescription:
    "Proto sample v2 approved in Gazipur; bio-polish finish and woven neck tape.",

  totalQuantity: "25000",
  sizeBreakdown: {
    xs: "2000",
    s: "4500",
    m: "7500",
    l: "6500",
    xl: "3000",
    xxl: "1500",
  },
  unitOfMeasurement: "Pieces (pcs)",

  mainFabricRequirementKg: "5750",
  fabricAvailability: "Partial Stock",
  accessoriesAndTrims:
    "Organic cotton main label, FSC hangtag, recycled polybag, 5-ply export carton",
  specialMaterialRequirements:
    "OEKO-TEX Standard 100 Class II dye lot certification required.",

  availableLines: "6",
  requiredCapacityPerDay: "1250",
  estimatedEfficiencyPercent: "74",
  productionComplexity: "Medium",

  targetFobPrice: "4.10",
  fabricCostPerPiece: "1.95",
  cmCostPerPiece: "0.95",
  accessoriesCostPerPiece: "0.32",
  otherCostPerPiece: "0.18",
  currency: "USD",

  productionStartDate: "2026-12-14",
  requiredShipmentDate: "2027-01-24",
  leadTimeDays: "51",
};
