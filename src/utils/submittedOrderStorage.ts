import { INITIAL_NEW_ORDER_DATA } from "../data/newOrderOptions";
import type { NewOrderFormData } from "../types/newOrder";
import type { StoredSubmittedOrder } from "../types/orderAnalysis";

const SUBMITTED_ORDER_STORAGE_KEY = "commitwise_last_submitted_order_v1";

export function saveSubmittedOrder(order: NewOrderFormData): StoredSubmittedOrder {
  const payload: StoredSubmittedOrder = {
    order,
    submittedAtIso: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(
      SUBMITTED_ORDER_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage errors in restricted browser contexts.
  }

  return payload;
}

export function loadSubmittedOrder(): StoredSubmittedOrder | null {
  try {
    const raw = window.localStorage.getItem(SUBMITTED_ORDER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSubmittedOrder>;
    if (!parsed || !parsed.order) return null;

    return {
      submittedAtIso: parsed.submittedAtIso ?? new Date().toISOString(),
      order: {
        ...INITIAL_NEW_ORDER_DATA,
        ...parsed.order,
        sizeBreakdown: {
          ...INITIAL_NEW_ORDER_DATA.sizeBreakdown,
          ...(parsed.order.sizeBreakdown ?? {}),
        },
      },
    };
  } catch {
    return null;
  }
}

export function clearSubmittedOrder(): void {
  try {
    window.localStorage.removeItem(SUBMITTED_ORDER_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
