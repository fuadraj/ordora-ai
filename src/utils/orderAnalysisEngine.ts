import { FACTORY_PROFILE } from "../data/mockDashboardData";
import { CURRENCY_SYMBOLS } from "../data/newOrderOptions";
import type { NewOrderFormData, ProductionComplexity } from "../types/newOrder";
import type {
  AnalysisDimensionResult,
  AnalysisRecommendation,
  AnalysisRiskLevel,
  DimensionStatus,
  OrderAnalysisResult,
  RecommendedAction,
} from "../types/orderAnalysis";
import { computeDaysBetween } from "./newOrderValidation";

/**
 * Prototype decision thresholds (transparent heuristic defaults; not industry-certified standards).
 */
export const ANALYSIS_THRESHOLDS = {
  acceptMinScore: 75,
  negotiateMinScore: 50,
  healthyMarginPercent: 14,
  strongMarginPercent: 18,
  minimumNegotiableMarginPercent: 8,
  minimumPrepDaysNonStock: 7,
  recommendedScheduleBufferDays: 5,
  factoryLinesTotal: FACTORY_PROFILE.linesCount, // 18 knit lines
} as const;

const COMPLEXITY_BENCHMARK_OUTPUT_PER_LINE: Record<ProductionComplexity, number> = {
  Low: 280,
  Medium: 220,
  High: 155,
};

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function parseNum(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function statusFromScore(score: number): DimensionStatus {
  if (score >= 78) return "Strong";
  if (score >= 58) return "Moderate";
  if (score >= 35) return "Weak";
  return "Critical";
}

function riskFromScore(score: number): AnalysisRiskLevel {
  if (score >= 75) return "Low";
  if (score >= 50) return "Medium";
  return "High";
}

function collectMissingCriticalInputs(order: NewOrderFormData): string[] {
  const missing: string[] = [];

  if (!order.buyerName.trim()) missing.push("Buyer name");
  if (!order.poNumber.trim()) missing.push("Purchase order number");
  if (!order.styleName.trim() && !order.garmentType.trim()) {
    missing.push("Garment type or style name");
  }
  if (parseNum(order.totalQuantity) <= 0) missing.push("Total order quantity (> 0)");
  if (parseNum(order.targetFobPrice) <= 0) missing.push("Target FOB price (> 0)");
  if (parseNum(order.availableLines) <= 0) missing.push("Available production lines (> 0)");
  if (parseNum(order.requiredCapacityPerDay) <= 0) {
    missing.push("Required daily production capacity (> 0)");
  }
  if (parseNum(order.estimatedEfficiencyPercent) <= 0) {
    missing.push("Estimated production efficiency (%)");
  }
  if (!order.orderDate) missing.push("Order date");
  if (!order.productionStartDate) missing.push("Production start date");
  if (!order.requiredShipmentDate) missing.push("Required shipment date");
  if (parseNum(order.leadTimeDays) <= 0) missing.push("Lead time (days)");

  return missing;
}

export function formatAnalysisTimestamp(date: Date = new Date()): string {
  return date.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function analyzeOrder(
  order: NewOrderFormData,
  analyzedAt: string = formatAnalysisTimestamp()
): OrderAnalysisResult {

  const missingFields = collectMissingCriticalInputs(order);
  const rawQuantity = parseNum(order.totalQuantity);
  const normalizedPieces =
    order.unitOfMeasurement === "Dozens (dz)" ? rawQuantity * 12 : rawQuantity;

  const targetFobPerPiece = parseNum(order.targetFobPrice);
  const fabricCostPerPiece = parseNum(order.fabricCostPerPiece);
  const cmCostPerPiece = parseNum(order.cmCostPerPiece);
  const accessoriesCostPerPiece = parseNum(order.accessoriesCostPerPiece);
  const otherCostPerPiece = parseNum(order.otherCostPerPiece);
  const estimatedUnitCost =
    fabricCostPerPiece +
    cmCostPerPiece +
    accessoriesCostPerPiece +
    otherCostPerPiece;

  const profitPerUnit = targetFobPerPiece - estimatedUnitCost;
  const profitMarginPercent =
    targetFobPerPiece > 0 ? (profitPerUnit / targetFobPerPiece) * 100 : 0;
  const totalEstimatedOrderValue = normalizedPieces * targetFobPerPiece;
  const totalEstimatedNetProfit = normalizedPieces * profitPerUnit;

  const currencySymbol = CURRENCY_SYMBOLS[order.currency];

  const profitabilityStatus =
    profitPerUnit < 0
      ? "Loss-Making"
      : profitMarginPercent >= ANALYSIS_THRESHOLDS.healthyMarginPercent
        ? "Healthy Margin"
        : profitMarginPercent >= ANALYSIS_THRESHOLDS.minimumNegotiableMarginPercent
          ? "Thin Margin"
          : "Break-Even Risk";

  const availableLines = parseNum(order.availableLines);
  const requiredDailyCapacity = parseNum(order.requiredCapacityPerDay);
  const estimatedEfficiencyPercent = parseNum(order.estimatedEfficiencyPercent);
  const mainFabricRequirementKg = parseNum(order.mainFabricRequirementKg);
  const gsm = parseNum(order.gsm);
  const leadTimeDays = parseNum(order.leadTimeDays);

  const benchmarkPerLine =
    COMPLEXITY_BENCHMARK_OUTPUT_PER_LINE[order.productionComplexity];
  const estimatedDailyLineOutput = Math.round(
    availableLines * benchmarkPerLine * (estimatedEfficiencyPercent / 72 || 1)
  );

  const prepWindowDays = computeDaysBetween(
    order.orderDate,
    order.productionStartDate
  );
  const availableProductionWindowDays = computeDaysBetween(
    order.productionStartDate,
    order.requiredShipmentDate
  );
  const requiredProductionDays =
    requiredDailyCapacity > 0
      ? Math.ceil(normalizedPieces / requiredDailyCapacity)
      : 0;
  const scheduleBufferDays =
    availableProductionWindowDays !== null
      ? availableProductionWindowDays - requiredProductionDays
      : null;

  // Handle INSUFFICIENT DATA cleanly
  if (missingFields.length > 0) {
    const emptyDimensions: AnalysisDimensionResult[] = [
      "Profitability Analysis",
      "Production Capacity",
      "Material Availability",
      "Delivery Feasibility",
      "Order Complexity",
      "Financial Risk",
      "Overall Risk Assessment",
    ].map((label, idx) => ({
      id: (
        [
          "profitability",
          "productionCapacity",
          "materialAvailability",
          "deliveryFeasibility",
          "orderComplexity",
          "financialRisk",
          "overallRisk",
        ] as const
      )[idx],
      label,
      score: 0,
      weightPercent: [25, 18, 14, 18, 8, 10, 7][idx],
      status: "Critical",
      riskLevel: "Unknown",
      explanation:
        "Evaluation paused due to missing required order, costing, or schedule inputs.",
    }));

    return {
      order,
      analyzedAt,
      hasInsufficientData: true,
      missingFields,
      recommendation: "INSUFFICIENT DATA",
      overallScore: 0,
      riskLevel: "Unknown",
      decisionSummary: `Cannot generate a reliable ACCEPT, NEGOTIATE, or REJECT decision yet. Missing critical inputs: ${missingFields.join(", ")}.`,
      overrideApplied: "Insufficient Data Guard",
      profitability: {
        currency: order.currency,
        currencySymbol,
        unitOfMeasurement: order.unitOfMeasurement,
        rawQuantity,
        normalizedPieces,
        targetFobPerPiece,
        fabricCostPerPiece,
        cmCostPerPiece,
        accessoriesCostPerPiece,
        otherCostPerPiece,
        estimatedUnitCost,
        profitPerUnit,
        profitMarginPercent,
        totalEstimatedOrderValue,
        totalEstimatedNetProfit,
        profitabilityStatus,
      },
      production: {
        availableLines,
        factoryTotalLines: ANALYSIS_THRESHOLDS.factoryLinesTotal,
        requiredDailyCapacity,
        estimatedEfficiencyPercent,
        productionComplexity: order.productionComplexity,
        estimatedDailyLineOutput,
        capacityRisk: "Unknown",
        requiredProductionDays,
        availableProductionWindowDays,
        scheduleBufferDays,
        leadTimeDays,
        assumptions: [
          "Complete all required order, production, and delivery dates to run feasibility checks.",
        ],
      },
      materials: {
        fabricAvailability: order.fabricAvailability,
        mainFabricRequirementKg,
        accessoriesAndTrims: order.accessoriesAndTrims,
        specialMaterialRequirements: order.specialMaterialRequirements,
        materialRisk: "Unknown",
      },
      dimensions: emptyDimensions,
      positiveFactors: [],
      warningFactors: [],
      criticalIssues: [
        `Missing required order parameters: ${missingFields.join(", ")}.`,
      ],
      recommendedActions: [
        {
          id: "complete-inputs",
          priority: "High",
          category: "Approval",
          title: "Complete missing order specifications",
          detail:
            "Return to the New Order Form to populate missing buyer, quantity, costing, and schedule fields before making a commitment decision.",
        },
      ],
    };
  }

  // --- Dimension A: Profitability Analysis (0-100) ---
  let profitabilityScore: number;
  if (profitPerUnit < 0) {
    profitabilityScore = clampScore(12 + profitMarginPercent); // Negative -> 0..12
  } else if (profitMarginPercent >= 20) {
    profitabilityScore = 96;
  } else if (profitMarginPercent >= ANALYSIS_THRESHOLDS.strongMarginPercent) {
    profitabilityScore = 90;
  } else if (profitMarginPercent >= ANALYSIS_THRESHOLDS.healthyMarginPercent) {
    profitabilityScore = 82;
  } else if (profitMarginPercent >= 10) {
    profitabilityScore = 66;
  } else if (profitMarginPercent >= ANALYSIS_THRESHOLDS.minimumNegotiableMarginPercent) {
    profitabilityScore = 52;
  } else {
    profitabilityScore = clampScore(20 + profitMarginPercent * 3.5);
  }

  const profitabilityExplanation =
    profitPerUnit < 0
      ? `Unit cost (${currencySymbol}${estimatedUnitCost.toFixed(2)}) exceeds target FOB (${currencySymbol}${targetFobPerPiece.toFixed(2)}), resulting in an estimated loss of ${currencySymbol}${Math.abs(totalEstimatedNetProfit).toLocaleString("en-US", { maximumFractionDigits: 0 })}.`
      : `Estimated unit profit is ${currencySymbol}${profitPerUnit.toFixed(2)} (${profitMarginPercent.toFixed(1)}% margin), generating ${currencySymbol}${totalEstimatedNetProfit.toLocaleString("en-US", { maximumFractionDigits: 0 })} total net profit.`;

  // --- Dimension B: Production Capacity (0-100) ---
  let capacityScore = 88;
  const capacityRatio =
    estimatedDailyLineOutput > 0
      ? requiredDailyCapacity / estimatedDailyLineOutput
      : 1.5;

  if (availableLines > ANALYSIS_THRESHOLDS.factoryLinesTotal) {
    capacityScore -= 45;
  } else if (availableLines >= 14) {
    capacityScore -= 18; // Consumes most of factory's 18 knit lines
  } else if (availableLines >= 10) {
    capacityScore -= 8;
  }

  if (capacityRatio > 1.2) {
    capacityScore -= 35;
  } else if (capacityRatio > 1.02) {
    capacityScore -= 20;
  } else if (capacityRatio > 0.9) {
    capacityScore -= 8;
  }

  if (estimatedEfficiencyPercent > 85 && order.productionComplexity === "High") {
    capacityScore -= 14;
  } else if (estimatedEfficiencyPercent < 60) {
    capacityScore -= 12;
  }

  capacityScore = clampScore(capacityScore);
  const capacityRisk = riskFromScore(capacityScore);
  const capacityAssumptions = [
    `Assumes ${ANALYSIS_THRESHOLDS.factoryLinesTotal} total active knit lines at ${FACTORY_PROFILE.factoryName} (${FACTORY_PROFILE.monthlyCapacityPcs.toLocaleString()} pcs/mo baseline).`,
    `Benchmark daily line output estimated at ~${benchmarkPerLine} pcs/line/day for ${order.productionComplexity.toLowerCase()} complexity at ~72% efficiency.`,
    "Live floor line-loading conflicts from other active buyer POs are not connected in this static prototype.",
  ];

  const capacityExplanation =
    capacityRatio > 1.05
      ? `Target output of ${requiredDailyCapacity.toLocaleString()} pcs/day exceeds benchmark capacity (~${estimatedDailyLineOutput.toLocaleString()} pcs/day) across ${availableLines} lines at ${estimatedEfficiencyPercent}% efficiency.`
      : `${availableLines} of ${ANALYSIS_THRESHOLDS.factoryLinesTotal} knit lines support ${requiredDailyCapacity.toLocaleString()} pcs/day (~${estimatedDailyLineOutput.toLocaleString()} pcs/day benchmark) at ${estimatedEfficiencyPercent}% efficiency.`;

  // --- Dimension C: Material Availability (0-100) ---
  let materialScore =
    order.fabricAvailability === "In Stock"
      ? 92
      : order.fabricAvailability === "Partial Stock"
        ? 74
        : order.fabricAvailability === "Buyer Nominated Supplier"
          ? 64
          : 54;

  if (
    order.fabricAvailability === "Mill Sourcing Required" &&
    leadTimeDays < 35
  ) {
    materialScore -= 16;
  } else if (
    order.fabricAvailability === "Partial Stock" &&
    leadTimeDays < 28
  ) {
    materialScore -= 10;
  }

  if (!order.accessoriesAndTrims.trim()) {
    materialScore -= 10;
  }
  if (
    order.specialMaterialRequirements.trim() &&
    leadTimeDays < 35 &&
    order.fabricAvailability !== "In Stock"
  ) {
    materialScore -= 6;
  }

  materialScore = clampScore(materialScore);
  const materialRisk = riskFromScore(materialScore);
  const materialExplanation =
    order.fabricAvailability === "In Stock"
      ? `Main fabric (${mainFabricRequirementKg > 0 ? `${mainFabricRequirementKg.toLocaleString()} kg` : "required volume"}) is marked In Stock, minimizing yarn and dyeing lead-time risk.`
      : `${order.fabricAvailability} status for ${mainFabricRequirementKg > 0 ? `${mainFabricRequirementKg.toLocaleString()} kg` : "main fabric"} requires active procurement coordination within a ${leadTimeDays}-day schedule.`;

  // --- Dimension D: Delivery Feasibility (0-100) ---
  let deliveryScore = 88;
  if (availableProductionWindowDays === null || availableProductionWindowDays <= 0) {
    deliveryScore = 10;
  } else if (scheduleBufferDays !== null && scheduleBufferDays < 0) {
    // Impossible under stated daily capacity
    deliveryScore = clampScore(25 + scheduleBufferDays * 2);
  } else if (scheduleBufferDays !== null && scheduleBufferDays < 3) {
    deliveryScore = 48;
  } else if (
    scheduleBufferDays !== null &&
    scheduleBufferDays < ANALYSIS_THRESHOLDS.recommendedScheduleBufferDays
  ) {
    deliveryScore = 66;
  } else if (scheduleBufferDays !== null && scheduleBufferDays >= 10) {
    deliveryScore = 94;
  }

  if (
    prepWindowDays !== null &&
    prepWindowDays < ANALYSIS_THRESHOLDS.minimumPrepDaysNonStock &&
    order.fabricAvailability !== "In Stock"
  ) {
    deliveryScore -= 14;
  }

  deliveryScore = clampScore(deliveryScore);
  const deliveryExplanation =
    availableProductionWindowDays === null || availableProductionWindowDays <= 0
      ? "Shipment date is not sufficiently after the production start date."
      : scheduleBufferDays !== null && scheduleBufferDays < 0
        ? `Requires ${requiredProductionDays} production days at ${requiredDailyCapacity.toLocaleString()} pcs/day, exceeding the ${availableProductionWindowDays}-day production window by ${Math.abs(scheduleBufferDays)} days.`
        : `Production needs ~${requiredProductionDays} days within a ${availableProductionWindowDays}-day production window (${scheduleBufferDays} days buffer for finishing, QC, and port handover).`;

  // --- Dimension E: Order Complexity (0-100) ---
  let complexityScore =
    order.productionComplexity === "Low"
      ? 92
      : order.productionComplexity === "Medium"
        ? 80
        : 64;

  if (gsm >= 280 && order.productionComplexity === "High") {
    complexityScore -= 8;
  }
  if (order.productionComplexity === "High" && estimatedEfficiencyPercent > 80) {
    complexityScore -= 12; // Optimistic efficiency target for complex garment
  }
  if (availableLines <= 2 && normalizedPieces >= 25000) {
    complexityScore -= 10;
  }

  complexityScore = clampScore(complexityScore);
  const complexityExplanation = `${order.garmentType || order.styleName} (${gsm > 0 ? `${gsm} GSM, ` : ""}${order.productionComplexity} complexity) running at ${estimatedEfficiencyPercent}% target efficiency across ${availableLines} lines.`;

  // --- Dimension F: Financial Risk (0-100) ---
  let financialScore = profitabilityScore;
  const fabricShareOfFob =
    targetFobPerPiece > 0 ? (fabricCostPerPiece / targetFobPerPiece) * 100 : 0;

  if (fabricShareOfFob > 65) {
    financialScore -= 10;
  }
  if (otherCostPerPiece === 0) {
    financialScore -= 4; // Missing allowance buffer
  }
  if (cmCostPerPiece <= 0) {
    financialScore -= 8;
  }
  financialScore = clampScore(financialScore);

  const financialExplanation =
    profitPerUnit < 0
      ? `Negative net margin (${profitMarginPercent.toFixed(1)}%) creates direct financial loss exposure on ${normalizedPieces.toLocaleString()} pcs.`
      : `Fabric accounts for ${fabricShareOfFob.toFixed(0)}% of target FOB; net unit buffer is ${currencySymbol}${profitPerUnit.toFixed(2)}/pc${otherCostPerPiece === 0 ? " (other overhead costs entered as 0)" : ""}.`;

  // --- Dimension G: Overall Risk Assessment (weighted composite) ---
  const weightedBaseScore =
    profitabilityScore * 0.27 +
    capacityScore * 0.2 +
    materialScore * 0.15 +
    deliveryScore * 0.2 +
    complexityScore * 0.08 +
    financialScore * 0.1;

  const overallRiskScore = clampScore(weightedBaseScore);

  const dimensions: AnalysisDimensionResult[] = [
    {
      id: "profitability",
      label: "Profitability Analysis",
      score: profitabilityScore,
      weightPercent: 25,
      status: statusFromScore(profitabilityScore),
      riskLevel: riskFromScore(profitabilityScore),
      explanation: profitabilityExplanation,
    },
    {
      id: "productionCapacity",
      label: "Production Capacity",
      score: capacityScore,
      weightPercent: 18,
      status: statusFromScore(capacityScore),
      riskLevel: capacityRisk,
      explanation: capacityExplanation,
      assumptions: capacityAssumptions,
    },
    {
      id: "materialAvailability",
      label: "Material Availability",
      score: materialScore,
      weightPercent: 14,
      status: statusFromScore(materialScore),
      riskLevel: materialRisk,
      explanation: materialExplanation,
    },
    {
      id: "deliveryFeasibility",
      label: "Delivery Feasibility",
      score: deliveryScore,
      weightPercent: 18,
      status: statusFromScore(deliveryScore),
      riskLevel: riskFromScore(deliveryScore),
      explanation: deliveryExplanation,
      assumptions: [
        "Finishing, final AQL inspection, and Gazipur-to-Chittagong port transit require an assumed 4–5 day post-sewing buffer.",
      ],
    },
    {
      id: "orderComplexity",
      label: "Order Complexity",
      score: complexityScore,
      weightPercent: 8,
      status: statusFromScore(complexityScore),
      riskLevel: riskFromScore(complexityScore),
      explanation: complexityExplanation,
    },
    {
      id: "financialRisk",
      label: "Financial Risk",
      score: financialScore,
      weightPercent: 10,
      status: statusFromScore(financialScore),
      riskLevel: riskFromScore(financialScore),
      explanation: financialExplanation,
    },
    {
      id: "overallRisk",
      label: "Overall Risk Assessment",
      score: overallRiskScore,
      weightPercent: 7,
      status: statusFromScore(overallRiskScore),
      riskLevel: riskFromScore(overallRiskScore),
      explanation: `Composite readiness score combining margin strength, ${availableLines}-line floor capacity, material sourcing, and ${leadTimeDays}-day delivery buffer.`,
    },
  ];

  // --- Gather Positive Factors, Warnings, and Critical Issues ---
  const positiveFactors: string[] = [];
  const warningFactors: string[] = [];
  const criticalIssues: string[] = [];

  if (profitMarginPercent >= ANALYSIS_THRESHOLDS.healthyMarginPercent) {
    positiveFactors.push(
      `Strong projected net margin of ${profitMarginPercent.toFixed(1)}% (${currencySymbol}${totalEstimatedNetProfit.toLocaleString("en-US", { maximumFractionDigits: 0 })} profit).`
    );
  } else if (profitPerUnit >= 0 && profitMarginPercent >= ANALYSIS_THRESHOLDS.minimumNegotiableMarginPercent) {
    warningFactors.push(
      `Moderate profit margin (${profitMarginPercent.toFixed(1)}%) sits below the ${ANALYSIS_THRESHOLDS.healthyMarginPercent}% prototype target threshold.`
    );
  } else if (profitPerUnit >= 0) {
    criticalIssues.push(
      `Very thin profit margin (${profitMarginPercent.toFixed(1)}%) leaves almost no buffer for yarn or overtime cost fluctuations.`
    );
  } else {
    criticalIssues.push(
      `Negative unit profit (${currencySymbol}${profitPerUnit.toFixed(2)}/pc): estimated production cost exceeds buyer target FOB.`
    );
  }

  if (scheduleBufferDays !== null && scheduleBufferDays < 0) {
    criticalIssues.push(
      `Unfeasible production timeline: ${requiredProductionDays} sewing days required vs. ${availableProductionWindowDays} days available before shipment.`
    );
  } else if (
    scheduleBufferDays !== null &&
    scheduleBufferDays < ANALYSIS_THRESHOLDS.recommendedScheduleBufferDays
  ) {
    warningFactors.push(
      `Tight delivery buffer of only ${scheduleBufferDays} day(s) between sewing completion and Ex-Factory shipment.`
    );
  } else if (scheduleBufferDays !== null) {
    positiveFactors.push(
      `Healthy ${scheduleBufferDays}-day schedule buffer supports finishing, AQL inspection, and port handover.`
    );
  }

  if (
    prepWindowDays !== null &&
    prepWindowDays < ANALYSIS_THRESHOLDS.minimumPrepDaysNonStock &&
    order.fabricAvailability !== "In Stock"
  ) {
    warningFactors.push(
      `Only ${prepWindowDays} day(s) before production start while fabric status is "${order.fabricAvailability}".`
    );
  }

  if (order.fabricAvailability === "In Stock") {
    positiveFactors.push(
      "Main knit fabric is In Stock, reducing pre-production mill delay risk."
    );
  } else if (order.fabricAvailability === "Mill Sourcing Required") {
    warningFactors.push(
      `Fabric requires mill sourcing (${mainFabricRequirementKg.toLocaleString()} kg); confirm knitting and dyeing slots early.`
    );
  }

  if (capacityRatio <= 1.0 && availableLines <= ANALYSIS_THRESHOLDS.factoryLinesTotal) {
    positiveFactors.push(
      `${availableLines} production lines match the ${requiredDailyCapacity.toLocaleString()} pcs/day output target.`
    );
  } else {
    warningFactors.push(
      `Daily capacity target (${requiredDailyCapacity.toLocaleString()} pcs/day) strains benchmark output (~${estimatedDailyLineOutput.toLocaleString()} pcs/day) for ${order.productionComplexity.toLowerCase()} complexity.`
    );
  }

  if (otherCostPerPiece === 0) {
    warningFactors.push(
      "Other estimated costs were entered as 0; confirm lab testing, washing, and local transport allowances."
    );
  }

  if (order.productionComplexity === "High" && estimatedEfficiencyPercent > 80) {
    warningFactors.push(
      `Efficiency target (${estimatedEfficiencyPercent}%) may be optimistic for High-complexity garments.`
    );
  }

  // --- Final Recommendation + Critical Condition Overrides ---
  const overallScore = overallRiskScore;
  let recommendation: AnalysisRecommendation =
    overallScore >= ANALYSIS_THRESHOLDS.acceptMinScore
      ? "ACCEPT"
      : overallScore >= ANALYSIS_THRESHOLDS.negotiateMinScore
        ? "NEGOTIATE"
        : "REJECT";

  let overrideApplied: string | null = null;

  const hasHighDeliveryRisk =
    deliveryScore < 50 ||
    (scheduleBufferDays !== null && scheduleBufferDays < 0);
  const hasCapacityShortageRisk =
    capacityScore < 50 ||
    capacityRatio > 1.15 ||
    availableLines > ANALYSIS_THRESHOLDS.factoryLinesTotal;

  if (profitPerUnit < 0) {
    const targetRec: AnalysisRecommendation =
      profitMarginPercent < -5 || overallScore < ANALYSIS_THRESHOLDS.negotiateMinScore
        ? "REJECT"
        : "NEGOTIATE";
    if (recommendation !== targetRec) {
      overrideApplied =
        "Negative Estimated Profit Guard prevented unconditional acceptance.";
    }
    recommendation = targetRec;
  } else if (scheduleBufferDays !== null && scheduleBufferDays < 0) {
    if (recommendation === "ACCEPT") {
      recommendation = "NEGOTIATE";
      overrideApplied =
        "Delivery Schedule Feasibility Guard capped decision at NEGOTIATE due to negative schedule buffer.";
    }
  } else if (hasHighDeliveryRisk && hasCapacityShortageRisk) {
    if (recommendation === "ACCEPT") {
      recommendation = "NEGOTIATE";
      overrideApplied =
        "Delivery & Capacity Feasibility Guard capped decision at NEGOTIATE due to tight delivery buffer and daily capacity shortfall.";
    }
  } else if (hasHighDeliveryRisk) {
    if (recommendation === "ACCEPT") {
      recommendation = "NEGOTIATE";
      overrideApplied =
        "High Delivery Risk Guard prevented unconditional ACCEPT due to insufficient schedule buffer.";
    }
  } else if (hasCapacityShortageRisk) {
    if (recommendation === "ACCEPT") {
      recommendation = "NEGOTIATE";
      overrideApplied =
        "Capacity Shortage Guard prevented unconditional ACCEPT because required daily output exceeds factory line benchmark by >15%.";
    }
  } else if (profitMarginPercent < ANALYSIS_THRESHOLDS.minimumNegotiableMarginPercent) {
    if (recommendation === "ACCEPT") {
      recommendation = "NEGOTIATE";
      overrideApplied =
        "Low Margin Guard (< 8%) prevented unconditional ACCEPT.";
    }
  }

  const riskLevel: AnalysisRiskLevel =
    (criticalIssues.length > 0 && recommendation === "REJECT") ||
    overallScore < 50
      ? "High"
      : recommendation === "ACCEPT" &&
          criticalIssues.length === 0 &&
          !hasHighDeliveryRisk &&
          !hasCapacityShortageRisk
        ? "Low"
        : "Medium";

  const decisionSummary =
    recommendation === "ACCEPT"
      ? `Order ${order.poNumber} scores ${overallScore}/100 with a ${profitMarginPercent.toFixed(1)}% projected margin and ${scheduleBufferDays ?? 0} days of delivery buffer. Recommended to ACCEPT under current Meghna Knitwear capacity.`
      : recommendation === "NEGOTIATE"
        ? `Order ${order.poNumber} scores ${overallScore}/100 with ${warningFactors.length + criticalIssues.length} commercial or schedule risk factor(s). Recommend NEGOTIATE before final buyer commitment.`
        : `Order ${order.poNumber} scores ${overallScore}/100 with critical profitability or feasibility gaps. Recommend REJECT unless buyer revises FOB pricing and delivery terms.`;

  // --- Deterministic Recommended Actions ---
  const recommendedActions: RecommendedAction[] = [];

  if (profitMarginPercent < ANALYSIS_THRESHOLDS.healthyMarginPercent) {
    const targetFobFor15Pct = estimatedUnitCost / 0.85;
    const uplift = Math.max(0.05, targetFobFor15Pct - targetFobPerPiece);
    recommendedActions.push({
      id: "negotiate-fob",
      priority: profitPerUnit < 0 ? "High" : "Medium",
      category: "Pricing",
      title: `Negotiate FOB price by +${currencySymbol}${uplift.toFixed(2)}/pc`,
      detail: `Raising FOB from ${currencySymbol}${targetFobPerPiece.toFixed(2)} toward ${currencySymbol}${targetFobFor15Pct.toFixed(2)} lifts projected margin to ~15% based on current unit cost (${currencySymbol}${estimatedUnitCost.toFixed(2)}).`,
    });
  }

  if (scheduleBufferDays !== null && scheduleBufferDays < ANALYSIS_THRESHOLDS.recommendedScheduleBufferDays) {
    const extraDaysNeeded =
      ANALYSIS_THRESHOLDS.recommendedScheduleBufferDays - scheduleBufferDays;
    recommendedActions.push({
      id: "extend-shipment",
      priority: scheduleBufferDays < 0 ? "High" : "Medium",
      category: "Schedule",
      title: `Request ${extraDaysNeeded}-day Ex-Factory shipment extension`,
      detail: `Current window provides ${availableProductionWindowDays} production days against ${requiredProductionDays} needed days; adding ${extraDaysNeeded} days restores a 5-day QC and port buffer.`,
    });
  }

  if (order.fabricAvailability !== "In Stock") {
    recommendedActions.push({
      id: "confirm-fabric",
      priority:
        order.fabricAvailability === "Mill Sourcing Required" ? "High" : "Medium",
      category: "Materials",
      title: "Confirm yarn & dyeing mill booking before LC sign-off",
      detail: `Lock ${mainFabricRequirementKg > 0 ? `${mainFabricRequirementKg.toLocaleString()} kg` : "fabric"} delivery date with supplier under "${order.fabricAvailability}" status to protect production start (${order.productionStartDate}).`,
    });
  }

  if (capacityRatio > 1.0 || availableLines > ANALYSIS_THRESHOLDS.factoryLinesTotal) {
    const suggestedLines = Math.min(
      ANALYSIS_THRESHOLDS.factoryLinesTotal,
      Math.ceil(requiredDailyCapacity / Math.max(1, benchmarkPerLine))
    );
    recommendedActions.push({
      id: "allocate-lines",
      priority: "High",
      category: "Production",
      title: `Allocate ${suggestedLines} knit lines or adjust daily output target`,
      detail: `${availableLines} lines face tight throughput for ${requiredDailyCapacity.toLocaleString()} pcs/day (${order.productionComplexity} complexity); increasing to ${suggestedLines} lines reduces overtime risk.`,
    });
  }

  if (otherCostPerPiece === 0) {
    recommendedActions.push({
      id: "verify-overheads",
      priority: "Low",
      category: "Pricing",
      title: "Verify testing, wash, and freight overhead allowance",
      detail: `Other estimated unit costs are currently ${currencySymbol}0.00; confirm compliance lab fees and local haulage before final costing approval.`,
    });
  }

  if (recommendedActions.length === 0) {
    recommendedActions.push({
      id: "proceed-approval",
      priority: "Low",
      category: "Approval",
      title: "Proceed with buyer PI confirmation and line reservation",
      detail: `Lock ${availableLines} knit lines starting ${order.productionStartDate} and schedule pre-production sample sign-off.`,
    });
  }

  return {
    order,
    analyzedAt,
    hasInsufficientData: false,
    missingFields: [],
    recommendation,
    overallScore,
    riskLevel,
    decisionSummary,
    overrideApplied,
    profitability: {
      currency: order.currency,
      currencySymbol,
      unitOfMeasurement: order.unitOfMeasurement,
      rawQuantity,
      normalizedPieces,
      targetFobPerPiece,
      fabricCostPerPiece,
      cmCostPerPiece,
      accessoriesCostPerPiece,
      otherCostPerPiece,
      estimatedUnitCost,
      profitPerUnit,
      profitMarginPercent,
      totalEstimatedOrderValue,
      totalEstimatedNetProfit,
      profitabilityStatus,
    },
    production: {
      availableLines,
      factoryTotalLines: ANALYSIS_THRESHOLDS.factoryLinesTotal,
      requiredDailyCapacity,
      estimatedEfficiencyPercent,
      productionComplexity: order.productionComplexity,
      estimatedDailyLineOutput,
      capacityRisk,
      requiredProductionDays,
      availableProductionWindowDays,
      scheduleBufferDays,
      leadTimeDays,
      assumptions: capacityAssumptions,
    },
    materials: {
      fabricAvailability: order.fabricAvailability,
      mainFabricRequirementKg,
      accessoriesAndTrims: order.accessoriesAndTrims,
      specialMaterialRequirements: order.specialMaterialRequirements,
      materialRisk,
    },
    dimensions,
    positiveFactors,
    warningFactors,
    criticalIssues,
    recommendedActions,
  };
}
