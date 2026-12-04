import { AlertCircle, ArrowLeft, Info } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnalysisDimensionsPanel } from "../components/analysis/AnalysisDimensionsPanel";
import { AnalysisFeasibilityAndFinancials } from "../components/analysis/AnalysisFeasibilityAndFinancials";
import { AnalysisHeaderAndDecision } from "../components/analysis/AnalysisHeaderAndDecision";
import { AnalysisRisksAndActions } from "../components/analysis/AnalysisRisksAndActions";
import { SAMPLE_NEW_ORDER_DATA } from "../data/newOrderOptions";
import type { StoredSubmittedOrder } from "../types/orderAnalysis";
import {
  analyzeOrder,
  formatAnalysisTimestamp,
} from "../utils/orderAnalysisEngine";
import {
  formatSubmissionDate,
  getOrderHistoryById,
} from "../utils/orderHistoryStorage";
import { loadSubmittedOrder } from "../utils/submittedOrderStorage";

export function AnalysisPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const historyId = searchParams.get("historyId");

  const [storedSubmitted] = useState<StoredSubmittedOrder | null>(() =>
    loadSubmittedOrder()
  );
  const [sourceMode, setSourceMode] = useState<"submitted" | "sample">(() =>
    storedSubmitted ? "submitted" : "sample"
  );
  const [analyzedAt, setAnalyzedAt] = useState<string>(() =>
    formatAnalysisTimestamp()
  );
  const [isReanalyzing, setIsReanalyzing] = useState(false);

  const historicalRecord = useMemo(
    () => (historyId ? getOrderHistoryById(historyId) : null),
    [historyId]
  );

  const isViewingHistorical = historicalRecord !== null;

  const activeOrder = isViewingHistorical
    ? historicalRecord.order
    : sourceMode === "submitted" && storedSubmitted
      ? storedSubmitted.order
      : SAMPLE_NEW_ORDER_DATA;

  const analysisResult = useMemo(
    () => analyzeOrder(activeOrder, analyzedAt),
    [activeOrder, analyzedAt]
  );

  const handleReanalyze = () => {
    setIsReanalyzing(true);
    window.setTimeout(() => {
      setAnalyzedAt(formatAnalysisTimestamp());
      setIsReanalyzing(false);
    }, 220);
  };

  const handleReturnToForm = () => {
    navigate("/dashboard/new-order");
  };

  const isUsingSubmitted =
    !isViewingHistorical &&
    sourceMode === "submitted" &&
    storedSubmitted !== null;

  return (
    <div className="space-y-6">
      {historyId && !isViewingHistorical && (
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
              Requested historical order record could not be found. Showing the{" "}
              {isUsingSubmitted ? "latest submitted order" : "sample analysis"}.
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

      {isViewingHistorical && historicalRecord && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3.5 text-xs text-indigo-950 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:text-sm"
        >
          <div className="flex items-start gap-2.5 sm:items-center">
            <Info
              size={18}
              className="mt-0.5 shrink-0 text-indigo-600 sm:mt-0"
            />
            <span>
              Viewing historical order submitted{" "}
              <strong>
                {formatSubmissionDate(historicalRecord.submittedAtIso)}
              </strong>{" "}
              (archived decision at submission:{" "}
              <strong>
                {historicalRecord.decision} {historicalRecord.score}/100
              </strong>
              ). The analysis below is a live re-evaluation using the latest
              ORDORA rules.
            </span>
          </div>
        </div>
      )}

      {!isViewingHistorical && !isUsingSubmitted && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:text-sm"
        >
          <div className="flex items-start gap-2.5 sm:items-center">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-600 sm:mt-0" />
            <span>
              {storedSubmitted
                ? "You are previewing the sample inquiry analysis. Your submitted order is still saved."
                : "No submitted order found in this session. Displaying sample analysis for Meghna Knitwear demo data."}
            </span>
          </div>
          <button
            type="button"
            onClick={handleReturnToForm}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 sm:self-auto"
          >
            <ArrowLeft size={14} />
            Enter New Order
          </button>
        </div>
      )}

      {/* Sections 1, 2, 3: Header, Final Decision, KPI Cards */}
      <AnalysisHeaderAndDecision
        result={analysisResult}
        isSubmittedOrder={isUsingSubmitted}
        isHistoricalOrder={isViewingHistorical}
        isReanalyzing={isReanalyzing}
        onReanalyze={handleReanalyze}
        onReturnToForm={handleReturnToForm}
        onBackToHistory={() => navigate("/dashboard/history")}
        onLoadSamplePreview={() => setSourceMode("sample")}
        onRestoreSubmitted={() => setSourceMode("submitted")}
        hasStoredSubmittedOrder={storedSubmitted !== null}
      />

      {analysisResult.hasInsufficientData ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900">
            Insufficient Data to Complete Full Breakdown
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Please complete the missing fields below in the New Order Form so
            ORDORA can calculate profitability, capacity, and delivery
            feasibility accurately:
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-rose-700">
            {analysisResult.missingFields.map((field) => (
              <li key={field}>{field}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={handleReturnToForm}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Return to Order Form
          </button>
        </section>
      ) : (
        <>
          {/* Section 4: Seven-Dimension Analysis Breakdown */}
          <AnalysisDimensionsPanel dimensions={analysisResult.dimensions} />

          {/* Sections 5 & 6: Production Feasibility & Financial Breakdown */}
          <AnalysisFeasibilityAndFinancials
            production={analysisResult.production}
            materials={analysisResult.materials}
            profitability={analysisResult.profitability}
          />

          {/* Sections 7 & 8: Risk & Warning Panel & Recommended Actions */}
          <AnalysisRisksAndActions
            criticalIssues={analysisResult.criticalIssues}
            warningFactors={analysisResult.warningFactors}
            positiveFactors={analysisResult.positiveFactors}
            recommendedActions={analysisResult.recommendedActions}
            onReturnToForm={handleReturnToForm}
            onOpenSimulator={() =>
              navigate(
                isViewingHistorical
                  ? `/dashboard/simulator?historyId=${encodeURIComponent(historicalRecord.id)}`
                  : "/dashboard/simulator"
              )
            }
            onOpenNegotiation={() =>
              navigate(
                isViewingHistorical
                  ? `/dashboard/negotiation?historyId=${encodeURIComponent(historicalRecord.id)}`
                  : "/dashboard/negotiation"
              )
            }
          />
        </>
      )}
    </div>
  );
}
