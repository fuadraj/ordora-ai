import { INITIAL_NEW_ORDER_DATA } from "../data/newOrderOptions";
import type { NewOrderFormData } from "../types/newOrder";
import type { OrderAnalysisResult } from "../types/orderAnalysis";
import type { OrderHistoryRecord } from "../types/orderHistory";
import { analyzeOrder } from "./orderAnalysisEngine";
import { loadSubmittedOrder } from "./submittedOrderStorage";

export const ORDER_HISTORY_STORAGE_KEY = "commitwise_order_history_v1";

const VALID_DECISIONS = new Set([
  "ACCEPT",
  "NEGOTIATE",
  "REJECT",
  "INSUFFICIENT DATA",
]);

function normalizeOrder(rawOrder: Partial<NewOrderFormData>): NewOrderFormData {
  return {
    ...INITIAL_NEW_ORDER_DATA,
    ...rawOrder,
    sizeBreakdown: {
      ...INITIAL_NEW_ORDER_DATA.sizeBreakdown,
      ...(rawOrder.sizeBreakdown ?? {}),
    },
  };
}

function isValidRecord(item: unknown): item is OrderHistoryRecord {
  if (!item || typeof item !== "object") return false;
  const candidate = item as Partial<OrderHistoryRecord>;
  return (
    typeof candidate.id === "string" &&
    candidate.id.length > 0 &&
    typeof candidate.submittedAtIso === "string" &&
    typeof candidate.buyer === "string" &&
    typeof candidate.poNumber === "string" &&
    typeof candidate.orderValue === "number" &&
    Number.isFinite(candidate.orderValue) &&
    typeof candidate.score === "number" &&
    Number.isFinite(candidate.score) &&
    typeof candidate.decision === "string" &&
    VALID_DECISIONS.has(candidate.decision) &&
    Boolean(candidate.order && typeof candidate.order === "object")
  );
}

export function loadOrderHistory(): OrderHistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(ORDER_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isValidRecord).map((record) => ({
      ...record,
      order: normalizeOrder(record.order),
    }));
  } catch {
    return [];
  }
}

export function saveOrderHistory(records: OrderHistoryRecord[]): void {
  try {
    window.localStorage.setItem(
      ORDER_HISTORY_STORAGE_KEY,
      JSON.stringify(records)
    );
  } catch {
    // Ignore storage errors in restricted browser environments.
  }
}

export function appendOrderToHistory(
  order: NewOrderFormData,
  analysis: OrderAnalysisResult,
  submissionKey?: string,
  submittedAtIsoOverride?: string
): OrderHistoryRecord[] {
  const existing = loadOrderHistory();

  if (
    submissionKey &&
    existing.some((entry) => entry.submissionKey === submissionKey)
  ) {
    return existing;
  }

  const nowMs = Date.now();
  const latest = existing[0];
  if (latest) {
    const latestTimeMs = Date.parse(latest.submittedAtIso);
    const withinDupWindow =
      Number.isFinite(latestTimeMs) && nowMs - latestTimeMs < 3000;
    const sameSnapshot =
      latest.poNumber === order.poNumber.trim() &&
      latest.buyer === order.buyerName.trim() &&
      latest.order.totalQuantity === order.totalQuantity &&
      latest.order.targetFobPrice === order.targetFobPrice;

    if (withinDupWindow && sameSnapshot) {
      return existing;
    }
  }

  const recordTimestamp =
    submittedAtIsoOverride && !Number.isNaN(Date.parse(submittedAtIsoOverride))
      ? submittedAtIsoOverride
      : new Date(nowMs).toISOString();

  const record: OrderHistoryRecord = {
    id: `hist-${nowMs}-${Math.random().toString(36).slice(2, 8)}`,
    order: normalizeOrder(order),
    submittedAtIso: recordTimestamp,
    buyer: order.buyerName.trim(),
    poNumber: order.poNumber.trim(),
    product: order.styleName.trim() || order.garmentType || "Unnamed Style",
    quantity: analysis.profitability.rawQuantity,
    unitOfMeasurement: order.unitOfMeasurement,
    orderValue: analysis.profitability.totalEstimatedOrderValue,
    currencySymbol: analysis.profitability.currencySymbol,
    decision: analysis.recommendation,
    score: analysis.overallScore,
    submissionKey,
  };

  const next = [record, ...existing];
  saveOrderHistory(next);
  return next;
}

/**
 * Safe one-time migration: if commitwise_order_history_v1 is empty and a valid
 * order exists in commitwise_last_submitted_order_v1, archive it without modifying
 * the original submitted-order record.
 */
export function initializeOrderHistoryWithMigration(): OrderHistoryRecord[] {
  const existing = loadOrderHistory();
  if (existing.length > 0) {
    return existing;
  }

  const latestSubmitted = loadSubmittedOrder();
  if (!latestSubmitted) {
    return existing;
  }

  const analysis = analyzeOrder(latestSubmitted.order);
  if (
    analysis.hasInsufficientData ||
    !latestSubmitted.order.buyerName.trim() ||
    !latestSubmitted.order.poNumber.trim()
  ) {
    return existing;
  }

  const migrationKey = `migrated-${latestSubmitted.submittedAtIso}-${latestSubmitted.order.poNumber.trim()}`;
  return appendOrderToHistory(
    latestSubmitted.order,
    analysis,
    migrationKey,
    latestSubmitted.submittedAtIso
  );
}

export function getOrderHistoryById(id: string): OrderHistoryRecord | null {
  if (!id.trim()) return null;
  const records = loadOrderHistory();
  return records.find((record) => record.id === id) ?? null;
}

export function formatSubmissionDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
