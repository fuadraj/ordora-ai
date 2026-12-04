import { CURRENCY_SYMBOLS } from "../data/newOrderOptions";
import type {
  NewOrderFormData,
  NewOrderStepIndex,
  OrderCalculationSummary,
  OrderUnit,
  ValidationErrors,
} from "../types/newOrder";

export function getShortUnitLabel(unit: OrderUnit): string {
  switch (unit) {
    case "Dozens (dz)":
      return "dz";
    case "Sets":
      return "sets";
    case "Pieces (pcs)":
    default:
      return "pcs";
  }
}

function parseNonNegative(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

function parsePositive(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function computeDaysBetween(startDate: string, endDate: string): number | null {
  if (!startDate || !endDate) return null;
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const diffMs = end.getTime() - start.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function calculateOrderSummary(
  data: NewOrderFormData
): OrderCalculationSummary {
  const quantityNum = parsePositive(data.totalQuantity) ?? 0;
  const effectivePieces =
    data.unitOfMeasurement === "Dozens (dz)" ? quantityNum * 12 : quantityNum;
  const sizes = data.sizeBreakdown;
  const sizeValues = [sizes.xs, sizes.s, sizes.m, sizes.l, sizes.xl, sizes.xxl];
  const sizeBreakdownSum = sizeValues.reduce((sum, raw) => {
    const val = parseNonNegative(raw);
    return sum + (val ?? 0);
  }, 0);

  const fobPriceNum = parsePositive(data.targetFobPrice) ?? 0;
  const fabricCost = parseNonNegative(data.fabricCostPerPiece) ?? 0;
  const cmCost = parseNonNegative(data.cmCostPerPiece) ?? 0;
  const accessoriesCost = parseNonNegative(data.accessoriesCostPerPiece) ?? 0;
  const otherCost = parseNonNegative(data.otherCostPerPiece) ?? 0;

  const unitCostTotal = fabricCost + cmCost + accessoriesCost + otherCost;
  const unitMargin = fobPriceNum - unitCostTotal;
  const marginPercent = fobPriceNum > 0 ? (unitMargin / fobPriceNum) * 100 : 0;

  const totalOrderValue = effectivePieces * fobPriceNum;
  const estimatedTotalProfit = effectivePieces * unitMargin;
  const calculatedLeadTimeDays = computeDaysBetween(
    data.orderDate,
    data.requiredShipmentDate
  );

  return {
    quantityNum,
    effectivePieces,
    sizeBreakdownSum,
    sizeMatchesTotal: quantityNum > 0 && sizeBreakdownSum === quantityNum,
    fobPriceNum,
    unitCostTotal,
    unitMargin,
    marginPercent,
    totalOrderValue,
    estimatedTotalProfit,
    calculatedLeadTimeDays,
    currencySymbol: CURRENCY_SYMBOLS[data.currency],
  };
}

export function validateStep(
  stepIndex: NewOrderStepIndex,
  data: NewOrderFormData
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (stepIndex === 0) {
    if (!data.buyerName.trim()) {
      errors.buyerName = "Buyer name is required.";
    }
    if (!data.buyerCountry.trim()) {
      errors.buyerCountry = "Buyer country is required.";
    }
    if (!data.buyerContact.trim()) {
      errors.buyerContact = "Buyer contact or reference is required.";
    }
    if (!data.poNumber.trim()) {
      errors.poNumber = "Purchase order number is required.";
    }
    if (!data.orderDate) {
      errors.orderDate = "Order date is required.";
    }
  }

  if (stepIndex === 1) {
    if (!data.garmentType.trim()) {
      errors.garmentType = "Please select or enter a garment type.";
    }
    if (!data.styleName.trim()) {
      errors.styleName = "Product or style name is required.";
    }
    if (!data.productCategory.trim()) {
      errors.productCategory = "Product category is required.";
    }
    if (!data.fabricComposition.trim()) {
      errors.fabricComposition = "Fabric composition is required.";
    }
    const gsmNum = parsePositive(data.gsm);
    if (gsmNum === null) {
      errors.gsm = "Enter a valid positive GSM value (e.g. 180).";
    } else if (gsmNum < 60 || gsmNum > 800) {
      errors.gsm = "GSM should be between 60 and 800.";
    }
  }

  if (stepIndex === 2) {
    const totalQty = parsePositive(data.totalQuantity);
    if (totalQty === null) {
      errors.totalQuantity = "Total order quantity must be greater than 0.";
    } else if (!Number.isInteger(totalQty)) {
      errors.totalQuantity =
        "Total order quantity must be a whole number (decimals are not allowed).";
    }

    const sizeEntries = Object.entries(data.sizeBreakdown) as Array<
      [keyof NewOrderFormData["sizeBreakdown"], string]
    >;
    let breakdownSum = 0;
    let hasNegativeOrInvalid = false;

    for (const [, raw] of sizeEntries) {
      if (raw.trim() === "") continue;
      const val = parseNonNegative(raw);
      if (val === null || !Number.isInteger(val)) {
        hasNegativeOrInvalid = true;
      } else {
        breakdownSum += val;
      }
    }

    if (hasNegativeOrInvalid) {
      errors.sizeBreakdown = "Size quantities must be whole non-negative numbers.";
    } else if (totalQty !== null && breakdownSum === 0) {
      errors.sizeBreakdown = "Enter at least one size-wise quantity breakdown.";
    } else if (
      totalQty !== null &&
      Number.isInteger(totalQty) &&
      breakdownSum !== totalQty
    ) {
      errors.sizeBreakdown = `Size breakdown total (${breakdownSum.toLocaleString()}) must match total quantity (${totalQty.toLocaleString()}).`;
    }
  }

  if (stepIndex === 3) {
    const fabricKg = parsePositive(data.mainFabricRequirementKg);
    if (fabricKg === null) {
      errors.mainFabricRequirementKg =
        "Enter main fabric requirement greater than 0 kg.";
    }
    if (!data.accessoriesAndTrims.trim()) {
      errors.accessoriesAndTrims =
        "List required accessories and trims for this order.";
    }
  }

  if (stepIndex === 4) {
    const lines = parsePositive(data.availableLines);
    if (lines === null || !Number.isInteger(lines)) {
      errors.availableLines = "Enter whole number of lines (1–18).";
    } else if (lines > 18) {
      errors.availableLines =
        "Meghna Knitwear operates up to 18 active knit lines.";
    }

    const capacity = parsePositive(data.requiredCapacityPerDay);
    if (capacity === null) {
      errors.requiredCapacityPerDay =
        "Required daily capacity must be greater than 0.";
    }

    const efficiency = parsePositive(data.estimatedEfficiencyPercent);
    if (efficiency === null || efficiency > 100) {
      errors.estimatedEfficiencyPercent =
        "Estimated efficiency must be between 1% and 100%.";
    }
  }

  if (stepIndex === 5) {
    if (parsePositive(data.targetFobPrice) === null) {
      errors.targetFobPrice = "Target FOB price must be greater than 0.";
    }
    if (parseNonNegative(data.fabricCostPerPiece) === null) {
      errors.fabricCostPerPiece = "Enter a valid fabric cost (0 or greater).";
    }
    if (parseNonNegative(data.cmCostPerPiece) === null) {
      errors.cmCostPerPiece = "Enter a valid CM cost (0 or greater).";
    }
    if (parseNonNegative(data.accessoriesCostPerPiece) === null) {
      errors.accessoriesCostPerPiece =
        "Enter a valid accessories cost (0 or greater).";
    }
    if (
      data.otherCostPerPiece.trim() !== "" &&
      parseNonNegative(data.otherCostPerPiece) === null
    ) {
      errors.otherCostPerPiece = "Other estimated costs cannot be negative.";
    }
  }

  if (stepIndex === 6) {
    if (!data.productionStartDate) {
      errors.productionStartDate = "Production start date is required.";
    } else if (data.orderDate && data.productionStartDate < data.orderDate) {
      errors.productionStartDate =
        "Production start date cannot be earlier than order date.";
    }

    if (!data.requiredShipmentDate) {
      errors.requiredShipmentDate = "Required shipment date is required.";
    } else if (
      data.productionStartDate &&
      data.requiredShipmentDate <= data.productionStartDate
    ) {
      errors.requiredShipmentDate =
        "Shipment date must be after the production start date.";
    } else if (data.orderDate && data.requiredShipmentDate <= data.orderDate) {
      errors.requiredShipmentDate =
        "Shipment date must be after the order date.";
    }

    const leadTime = parsePositive(data.leadTimeDays);
    if (leadTime === null || !Number.isInteger(leadTime)) {
      errors.leadTimeDays = "Lead time must be a positive number of days.";
    }
  }

  return errors;
}

export function validateAllSections(data: NewOrderFormData): {
  isValid: boolean;
  firstInvalidStep: NewOrderStepIndex | null;
  errorsByStep: Record<number, ValidationErrors>;
} {
  const errorsByStep: Record<number, ValidationErrors> = {};
  let firstInvalidStep: NewOrderStepIndex | null = null;

  for (let step = 0; step <= 6; step += 1) {
    const typedStep = step as NewOrderStepIndex;
    const stepErrors = validateStep(typedStep, data);
    errorsByStep[step] = stepErrors;
    if (Object.keys(stepErrors).length > 0 && firstInvalidStep === null) {
      firstInvalidStep = typedStep;
    }
  }

  return {
    isValid: firstInvalidStep === null,
    firstInvalidStep,
    errorsByStep,
  };
}
