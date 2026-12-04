import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  MessageSquareMore,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BuyerMessageComposer } from "../components/negotiation/BuyerMessageComposer";
import { NegotiationOverviewCard } from "../components/negotiation/NegotiationOverviewCard";
import { NegotiationRecommendationsCard } from "../components/negotiation/NegotiationRecommendationsCard";
import { PricingStrategyCard } from "../components/negotiation/PricingStrategyCard";
import { TargetScenarioPreviewCard } from "../components/negotiation/TargetScenarioPreviewCard";
import { SAMPLE_NEW_ORDER_DATA } from "../data/newOrderOptions";
import type { NewOrderFormData } from "../types/newOrder";
import type { StoredSubmittedOrder } from "../types/orderAnalysis";
import { buildNegotiationPlan } from "../utils/negotiationEngine";
import { getOrderHistoryById } from "../utils/orderHistoryStorage";
import { loadSubmittedOrder } from "../utils/submittedOrderStorage";

interface NegotiationWorkspaceProps {
  activeOrder: NewOrderFormData;
  isSubmittedOrder: boolean;
  isViewingHistorical: boolean;
  historyId: string | null;
  invalidHistoryIdRequested: boolean;
}

function NegotiationWorkspace({
  activeOrder,
  isSubmittedOrder,
  isViewingHistorical,
  historyId,
  invalidHistoryIdRequested,
}: NegotiationWorkspaceProps) {
  const navigate = useNavigate();
  const plan = useMemo(() => buildNegotiationPlan(activeOrder), [activeOrder]);
  const [emailMessage, setEmailMessage] = useState<string>(() => plan.emailDraft);

  const handleRegenerateMessage = () => {
    setEmailMessage(plan.emailDraft);
  };

  const contextQuery =
    isViewingHistorical && historyId
      ? `?historyId=${encodeURIComponent(historyId)}`
      : "";

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <MessageSquareMore size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Negotiation Assistant
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Rule-based counter-offer targets, risk talking points, and
              editable buyer correspondence
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isViewingHistorical && (
            <button
              type="button"
              onClick={() => navigate("/dashboard/history")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 sm:text-sm"
            >
              <ArrowLeft size={15} />
              Back to History
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate(`/dashboard/analysis${contextQuery}`)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
          >
            <BarChart3 size={15} />
            View Analysis
          </button>

          <button
            type="button"
            onClick={() => navigate(`/dashboard/simulator${contextQuery}`)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
          >
            <SlidersHorizontal size={15} />
            What-If Simulator
          </button>
        </div>
      </section>

      {invalidHistoryIdRequested && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:text-sm"
        >
          <div className="flex items-start gap-2.5 sm:items-center">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-amber-600 sm:mt-0"
            />
            <span>
              Requested historical order record could not be found. Showing
              negotiation plan for the{" "}
              {isSubmittedOrder ? "latest submitted order" : "sample scenario"}.
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate("/dashboard/history")}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 sm:self-auto"
          >
            <ArrowLeft size={14} />
            Back to Order History
          </button>
        </div>
      )}

      {!isViewingHistorical && !isSubmittedOrder && !invalidHistoryIdRequested && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:text-sm"
        >
          <div className="flex items-start gap-2.5 sm:items-center">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-amber-600 sm:mt-0"
            />
            <span>
              No submitted order found in this session. Displaying negotiation
              strategy for the labeled Meghna Knitwear sample scenario (mock
              factory assumptions).
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate("/dashboard/new-order")}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 sm:self-auto"
          >
            <ArrowLeft size={14} />
            Enter New Order
          </button>
        </div>
      )}

      {/* 3. Negotiation Overview */}
      <NegotiationOverviewCard
        baseline={plan.baselineAnalysis}
        isSubmittedOrder={isSubmittedOrder}
        isHistoricalOrder={isViewingHistorical}
      />

      {/* 4 & 7. Recommended Buyer Terms + Scenario Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <PricingStrategyCard
            pricing={plan.pricingStrategy}
            operationalTerms={plan.operationalTerms}
          />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <TargetScenarioPreviewCard
            baseline={plan.baselineAnalysis}
            targetScenario={plan.targetScenarioAnalysis}
            recommendedTargetFob={plan.pricingStrategy.recommendedTargetFobPrice}
          />
        </div>
      </div>

      {/* 5. Negotiation Recommendations */}
      <NegotiationRecommendationsCard items={plan.recommendations} />

      {/* 6. Buyer Negotiation Message */}
      <BuyerMessageComposer
        subject={plan.emailSubject}
        message={emailMessage}
        onChangeMessage={setEmailMessage}
        onRegenerate={handleRegenerateMessage}
      />
    </div>
  );
}

export function NegotiationPage() {
  const [searchParams] = useSearchParams();
  const historyId = searchParams.get("historyId");
  const [storedSubmitted] = useState<StoredSubmittedOrder | null>(() =>
    loadSubmittedOrder()
  );

  const historicalRecord = useMemo(
    () => (historyId ? getOrderHistoryById(historyId) : null),
    [historyId]
  );

  const isViewingHistorical = historicalRecord !== null;
  const isSubmittedOrder = !isViewingHistorical && storedSubmitted !== null;
  const invalidHistoryIdRequested = Boolean(historyId && !historicalRecord);

  const activeOrder: NewOrderFormData = isViewingHistorical
    ? historicalRecord.order
    : storedSubmitted
      ? storedSubmitted.order
      : SAMPLE_NEW_ORDER_DATA;

  const contextKey = isViewingHistorical
    ? `hist-${historicalRecord.id}`
    : isSubmittedOrder
      ? `sub-${storedSubmitted?.submittedAtIso ?? "latest"}`
      : "sample";

  return (
    <NegotiationWorkspace
      key={contextKey}
      activeOrder={activeOrder}
      isSubmittedOrder={isSubmittedOrder}
      isViewingHistorical={isViewingHistorical}
      historyId={historicalRecord?.id ?? null}
      invalidHistoryIdRequested={invalidHistoryIdRequested}
    />
  );
}
