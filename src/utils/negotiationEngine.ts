import { FACTORY_PROFILE } from "../data/mockDashboardData";
import type { NewOrderFormData } from "../types/newOrder";
import type {
  NegotiationPlan,
  NegotiationRecommendationItem,
  OperationalTermsRecommendation,
  PricingStrategy,
} from "../types/negotiation";
import type { OrderAnalysisResult } from "../types/orderAnalysis";
import { ANALYSIS_THRESHOLDS, analyzeOrder } from "./orderAnalysisEngine";

const TARGET_HEALTHY_MARGIN_PERCENT = 16; // Midpoint of 14%–18% prototype healthy band

function roundUpCents(value: number): number {
  return Math.ceil(value * 100) / 100;
}

export function buildPricingStrategy(
  baseline: OrderAnalysisResult
): { strategy: PricingStrategy; targetScenario: OrderAnalysisResult } {
  const { order, profitability } = baseline;
  const symbol = profitability.currencySymbol;
  const unitCost = profitability.estimatedUnitCost;
  const currentFob = profitability.targetFobPerPiece;

  const minMarginFloor = ANALYSIS_THRESHOLDS.minimumNegotiableMarginPercent;
  const minFloorFob =
    unitCost > 0
      ? roundUpCents(unitCost / (1 - minMarginFloor / 100))
      : currentFob;

  const targetBandFob =
    unitCost > 0
      ? roundUpCents(unitCost / (1 - TARGET_HEALTHY_MARGIN_PERCENT / 100))
      : currentFob;

  // Never recommend lowering FOB below what the buyer already offered.
  const recommendedTargetFob = Math.max(currentFob, targetBandFob);
  const fobIncreaseNeeded = Math.max(0, recommendedTargetFob - currentFob);

  const targetOrder: NewOrderFormData =
    fobIncreaseNeeded > 0
      ? {
          ...order,
          targetFobPrice: recommendedTargetFob.toFixed(2),
        }
      : order;

  const targetScenario = analyzeOrder(targetOrder, baseline.analyzedAt);

  const assumptions: string[] = [
    `Minimum acceptable FOB targets an ${minMarginFloor}% prototype margin floor based on entered unit cost (${symbol}${unitCost.toFixed(2)}/pc).`,
    `Recommended target FOB aims for a ${TARGET_HEALTHY_MARGIN_PERCENT}% margin anchor (within the ${ANALYSIS_THRESHOLDS.healthyMarginPercent}%–${ANALYSIS_THRESHOLDS.strongMarginPercent}% prototype healthy band) without reducing an already-higher buyer offer.`,
    "Unit cost assumes entered fabric, CM, accessories, and other costs remain fixed during negotiation; actual yarn or overtime shifts may alter final realized margin.",
    "Projected pricing outcomes are prototype decision-support estimates and not guaranteed commercial results.",
  ];

  const strategy: PricingStrategy = {
    currencySymbol: symbol,
    currentFobPrice: currentFob,
    minimumAcceptableFobPrice: minFloorFob,
    recommendedTargetFobPrice: recommendedTargetFob,
    fobIncreaseNeeded,
    expectedMarginAtTargetPercent: targetScenario.profitability.profitMarginPercent,
    expectedNetProfitAtTarget: targetScenario.profitability.totalEstimatedNetProfit,
    minimumMarginFloorPercent: minMarginFloor,
    targetMarginGoalPercent: TARGET_HEALTHY_MARGIN_PERCENT,
    assumptions,
  };

  return { strategy, targetScenario };
}

export function buildNegotiationRecommendations(
  baseline: OrderAnalysisResult,
  pricing: PricingStrategy
): {
  items: NegotiationRecommendationItem[];
  recommendedExtensionDays: number;
} {
  const { order, profitability, production, materials } = baseline;
  const symbol = profitability.currencySymbol;
  const items: NegotiationRecommendationItem[] = [];

  if (baseline.hasInsufficientData) {
    items.push({
      id: "missing-data",
      issue: `Missing critical order inputs (${baseline.missingFields.join(", ")}).`,
      businessImpact:
        "Commercial pricing and delivery commitments cannot be safely negotiated without complete costing and schedule data.",
      recommendedAction:
        "Complete all required fields in the New Order Form before initiating buyer counter-offers.",
      priority: "High",
    });
    return { items, recommendedExtensionDays: 0 };
  }

  // 1. Margin / Pricing rule
  if (profitability.profitPerUnit < 0) {
    items.push({
      id: "negative-margin",
      issue: `Target FOB (${symbol}${pricing.currentFobPrice.toFixed(2)}/pc) is below estimated unit cost (${symbol}${profitability.estimatedUnitCost.toFixed(2)}/pc).`,
      businessImpact: `Projected net loss of ${symbol}${Math.abs(profitability.totalEstimatedNetProfit).toLocaleString("en-US", { maximumFractionDigits: 0 })} across ${profitability.normalizedPieces.toLocaleString()} pcs.`,
      recommendedAction: `Counter-propose FOB at ${symbol}${pricing.recommendedTargetFobPrice.toFixed(2)}/pc (strict walk-away floor: ${symbol}${pricing.minimumAcceptableFobPrice.toFixed(2)}/pc).`,
      priority: "High",
    });
  } else if (
    profitability.profitMarginPercent < ANALYSIS_THRESHOLDS.healthyMarginPercent
  ) {
    items.push({
      id: "low-margin",
      issue: `Current profit margin (${profitability.profitMarginPercent.toFixed(1)}%) sits below the ${ANALYSIS_THRESHOLDS.healthyMarginPercent}% healthy prototype threshold.`,
      businessImpact: `Slim unit buffer (${symbol}${profitability.profitPerUnit.toFixed(2)}/pc) leaves little protection against yarn price changes or overtime shifts.`,
      recommendedAction: `Negotiate a +${symbol}${pricing.fobIncreaseNeeded.toFixed(2)}/pc FOB uplift toward ${symbol}${pricing.recommendedTargetFobPrice.toFixed(2)}/pc (minimum ${symbol}${pricing.minimumAcceptableFobPrice.toFixed(2)}/pc).`,
      priority:
        profitability.profitMarginPercent <
        ANALYSIS_THRESHOLDS.minimumNegotiableMarginPercent
          ? "High"
          : "Medium",
    });
  }

  // 2. Delivery feasibility rule
  let recommendedExtensionDays = 0;
  if (
    production.scheduleBufferDays !== null &&
    production.scheduleBufferDays < ANALYSIS_THRESHOLDS.recommendedScheduleBufferDays
  ) {
    recommendedExtensionDays =
      ANALYSIS_THRESHOLDS.recommendedScheduleBufferDays -
      production.scheduleBufferDays;
    const isNegative = production.scheduleBufferDays < 0;
    items.push({
      id: "delivery-risk",
      issue: isNegative
        ? `Production requires ${production.requiredProductionDays} days vs. ${production.availableProductionWindowDays} available days (${production.scheduleBufferDays}d buffer).`
        : `Tight delivery buffer of ${production.scheduleBufferDays} day(s) before shipment (${order.requiredShipmentDate}).`,
      businessImpact: isNegative
        ? "Cannot meet shipment date under stated daily output without overtime or air-freight penalty risk."
        : "Minimal buffer for finishing, AQL final inspection, and Gazipur-to-Chittagong port transit.",
      recommendedAction: `Request a ${recommendedExtensionDays}-day Ex-Factory shipment extension to restore a ${ANALYSIS_THRESHOLDS.recommendedScheduleBufferDays}-day QC and port buffer.`,
      priority: isNegative ? "High" : "Medium",
    });
  }

  // 3. Fabric sourcing risk rule
  if (materials.fabricAvailability !== "In Stock") {
    const isMillSourcing =
      materials.fabricAvailability === "Mill Sourcing Required";
    items.push({
      id: "fabric-sourcing",
      issue: `Main fabric (${materials.mainFabricRequirementKg.toLocaleString()} kg) is marked "${materials.fabricAvailability}".`,
      businessImpact:
        "Unconfirmed knitting, dyeing, or nominated-mill dispatch dates can delay production start and compress sewing days.",
      recommendedAction: isMillSourcing
        ? "Require mill booking confirmation and LC opening within 5 days, or request +7 days fabric lead-time allowance."
        : "Secure supplier dispatch commitment ahead of production start and link shipment SLA to timely material arrival.",
      priority:
        isMillSourcing && production.leadTimeDays < 35 ? "High" : "Medium",
    });
  }

  // 4. Capacity shortage rule
  const capacityRatio =
    production.estimatedDailyLineOutput > 0
      ? production.requiredDailyCapacity / production.estimatedDailyLineOutput
      : 1.5;

  if (
    capacityRatio > 1.0 ||
    production.availableLines > ANALYSIS_THRESHOLDS.factoryLinesTotal
  ) {
    items.push({
      id: "capacity-shortage",
      issue: `Daily target (${production.requiredDailyCapacity.toLocaleString()} pcs/day) exceeds benchmark output (~${production.estimatedDailyLineOutput.toLocaleString()} pcs/day across ${production.availableLines} lines).`,
      businessImpact:
        "Sustained line overload raises overtime cost, operator fatigue, and quality rework risk.",
      recommendedAction:
        "Propose staggered split shipments, allocate extra knit lines if free, or seek buyer sign-off for approved subcontracting.",
      priority: capacityRatio > 1.2 ? "High" : "Medium",
    });
  }

  // 5. Missing overhead allowance check
  if (profitability.otherCostPerPiece === 0) {
    items.push({
      id: "overhead-check",
      issue: "Other estimated unit costs are recorded as 0.",
      businessImpact:
        "Unaccounted lab testing, specialty wash, or port haulage fees may reduce realized net margin.",
      recommendedAction:
        "Clarify whether buyer covers third-party lab testing and inspection charges outside FOB.",
      priority: "Low",
    });
  }

  // 6. Healthy baseline acceptance
  if (baseline.recommendation === "ACCEPT" && items.length === 0) {
    items.push({
      id: "healthy-accept",
      issue: "Order meets profitability, capacity, material, and schedule thresholds.",
      businessImpact: `Delivers ${symbol}${profitability.totalEstimatedNetProfit.toLocaleString("en-US", { maximumFractionDigits: 0 })} projected profit (${profitability.profitMarginPercent.toFixed(1)}% margin) with ${baseline.riskLevel} risk.`,
      recommendedAction:
        "Accept the order at current terms, lock knit line allocation, and issue buyer order confirmation.",
      priority: "Low",
    });
  }

  return { items, recommendedExtensionDays };
}

export function generateBuyerNegotiationEmail(
  baseline: OrderAnalysisResult,
  pricing: PricingStrategy,
  recommendedExtensionDays: number
): { subject: string; body: string } {
  const { order, profitability, materials, recommendation } = baseline;
  const symbol = pricing.currencySymbol;
  const styleLabel = order.styleName.trim() || order.garmentType || "Garment Order";
  const qtyText = `${profitability.rawQuantity.toLocaleString()} ${order.unitOfMeasurement}`;

  const needsPriceAdjust = pricing.fobIncreaseNeeded > 0.009;
  const needsScheduleAdjust = recommendedExtensionDays > 0;
  const needsMaterialConfirm = materials.fabricAvailability !== "In Stock";

  const subject =
    recommendation === "ACCEPT" && !needsPriceAdjust && !needsScheduleAdjust
      ? `Order Confirmation & Production Schedule — ${order.poNumber} (${styleLabel})`
      : `Commercial & Schedule Review — ${order.poNumber} (${styleLabel})`;

  const proposalBullets: string[] = [];

  if (needsPriceAdjust) {
    proposalBullets.push(
      `• Target FOB Price: ${symbol}${pricing.recommendedTargetFobPrice.toFixed(2)} per piece (compared to current ${symbol}${pricing.currentFobPrice.toFixed(2)}/pc), reflecting current ${order.gsm ? `${order.gsm} GSM ` : ""}${order.fabricComposition || "knit fabric"}, CM, and compliant trim costs.`
    );
  }

  if (needsScheduleAdjust) {
    proposalBullets.push(
      `• Ex-Factory Shipment Window: Extend shipment target (${order.requiredShipmentDate}) by ${recommendedExtensionDays} day(s) to preserve full finishing, AQL quality inspection, and port transit lead time.`
    );
  }

  if (needsMaterialConfirm) {
    proposalBullets.push(
      `• Material Readiness: Confirm "${materials.fabricAvailability}" allocation for ${materials.mainFabricRequirementKg.toLocaleString()} kg main fabric prior to production start (${order.productionStartDate}).`
    );
  }

  const bodyLines: string[] = [
    `Dear ${order.buyerName} Sourcing & Merchandising Team,`,
    "",
    `Thank you for sharing ${order.poNumber} for ${styleLabel} (${qtyText}) with ${FACTORY_PROFILE.factoryName}, ${FACTORY_PROFILE.location}.`,
    "",
  ];

  if (proposalBullets.length > 0) {
    bodyLines.push(
      "Following our line-capacity and costing review, we are keen to move forward with your program and kindly propose the following adjustments so we can guarantee on-time delivery and consistent export quality:",
      "",
      ...proposalBullets,
      "",
      "Please let us know if these terms work for your merchandising schedule so we can immediately lock knitting line capacity and proceed with pre-production approvals."
    );
  } else {
    bodyLines.push(
      `We have completed our costing, material, and ${baseline.production.availableLines}-line capacity review for ${qtyText} targeting Ex-Factory ${order.requiredShipmentDate}.`,
      "",
      `We are pleased to confirm that ${FACTORY_PROFILE.factoryName} can accept ${order.poNumber} at the proposed ${symbol}${pricing.currentFobPrice.toFixed(2)}/pc FOB and schedule.`,
      "",
      "Kindly share your formal confirmation so we can lock line allocation starting " +
        `${order.productionStartDate} and initiate pre-production sample sign-off.`
    );
  }

  bodyLines.push(
    "",
    "Warm regards,",
    FACTORY_PROFILE.ownerName,
    `${FACTORY_PROFILE.ownerRole}, ${FACTORY_PROFILE.factoryName}`,
    FACTORY_PROFILE.location
  );

  return {
    subject,
    body: bodyLines.join("\n"),
  };
}

const COMPLEXITY_BENCHMARK_PER_LINE: Record<
  NewOrderFormData["productionComplexity"],
  number
> = {
  Low: 280,
  Medium: 220,
  High: 155,
};

function addDaysToIsoDate(dateStr: string, days: number): string {
  if (!dateStr || days <= 0) return dateStr;
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function buildOperationalTerms(
  baseline: OrderAnalysisResult,
  recommendedExtensionDays: number
): OperationalTermsRecommendation {
  const { order, production } = baseline;
  const currentShipmentDate = order.requiredShipmentDate;
  const recommendedShipmentDate = addDaysToIsoDate(
    currentShipmentDate,
    recommendedExtensionDays
  );

  const deliverySummary =
    recommendedExtensionDays > 0
      ? `Request +${recommendedExtensionDays} day(s) Ex-Factory extension (${currentShipmentDate} → ${recommendedShipmentDate}) to ensure a ${ANALYSIS_THRESHOLDS.recommendedScheduleBufferDays}-day QC & port buffer.`
      : `Current shipment date (${currentShipmentDate}) maintains a ${production.scheduleBufferDays ?? 0}-day buffer.`;

  const benchmarkPerLine =
    COMPLEXITY_BENCHMARK_PER_LINE[order.productionComplexity];
  const effBenchmarkPerLine =
    benchmarkPerLine * (production.estimatedEfficiencyPercent / 72 || 1);
  const linesForTarget =
    effBenchmarkPerLine > 0
      ? Math.min(
          ANALYSIS_THRESHOLDS.factoryLinesTotal,
          Math.ceil(production.requiredDailyCapacity / effBenchmarkPerLine)
        )
      : production.availableLines;

  const recommendedLines = Math.max(production.availableLines, linesForTarget);
  const additionalLinesNeeded = Math.max(
    0,
    recommendedLines - production.availableLines
  );

  const productionSummary =
    additionalLinesNeeded > 0
      ? `Allocate +${additionalLinesNeeded} additional knit line(s) (${production.availableLines} → ${recommendedLines} of ${production.factoryTotalLines}) or lower daily pace to ~${production.estimatedDailyLineOutput.toLocaleString()} pcs/day.`
      : `Allocated ${production.availableLines} knit line(s) support the ${production.requiredDailyCapacity.toLocaleString()} pcs/day target.`;

  return {
    currentShipmentDate,
    recommendedShipmentDate,
    recommendedShipmentExtensionDays: recommendedExtensionDays,
    deliverySummary,
    currentLines: production.availableLines,
    recommendedLines,
    additionalLinesNeeded,
    productionSummary,
  };
}

export function buildNegotiationPlan(order: NewOrderFormData): NegotiationPlan {
  const baselineAnalysis = analyzeOrder(order);
  const { strategy, targetScenario } = buildPricingStrategy(baselineAnalysis);
  const { items, recommendedExtensionDays } = buildNegotiationRecommendations(
    baselineAnalysis,
    strategy
  );
  const operationalTerms = buildOperationalTerms(
    baselineAnalysis,
    recommendedExtensionDays
  );
  const { subject, body } = generateBuyerNegotiationEmail(
    baselineAnalysis,
    strategy,
    recommendedExtensionDays
  );

  return {
    baselineAnalysis,
    pricingStrategy: strategy,
    operationalTerms,
    recommendations: items,
    targetScenarioAnalysis: targetScenario,
    recommendedShipmentExtensionDays: recommendedExtensionDays,
    emailSubject: subject,
    emailDraft: body,
  };
}
