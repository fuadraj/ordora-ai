import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  MessageSquareMore,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BaselineOrderSummary } from "../components/simulator/BaselineOrderSummary";
import { ScenarioComparisonTable } from "../components/simulator/ScenarioComparisonTable";
import { SimulatorControlsPanel } from "../components/simulator/SimulatorControlsPanel";
import { SimulatorRiskSummary } from "../components/simulator/SimulatorRiskSummary";
import { SAMPLE_NEW_ORDER_DATA } from "../data/newOrderOptions";
import type { NewOrderFormData } from "../types/newOrder";
import type { StoredSubmittedOrder } from "../types/orderAnalysis";
import { computeDaysBetween } from "../utils/newOrderValidation";
import {
  ANALYSIS_THRESHOLDS,
  analyzeOrder,
} from "../utils/orderAnalysisEngine";
import { getOrderHistoryById } from "../utils/orderHistoryStorage";
import { loadSubmittedOrder } from "../utils/submittedOrderStorage";

function shiftIsoDate(dateStr: string, deltaDays: number): string {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  date.setDate(date.getDate() + deltaDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface SimulatorWorkspaceProps {
  baselineOrder: NewOrderFormData;
  isSubmittedOrder: boolean;
  isViewingHistorical: boolean;
  historyId: string | null;
  invalidHistoryIdRequested: boolean;
}

function SimulatorWorkspace({
  baselineOrder,
  isSubmittedOrder,
  isViewingHistorical,
  historyId,
  invalidHistoryIdRequested,
}: SimulatorWorkspaceProps) {
  const navigate = useNavigate();

  const baselineAnalysis = useMemo(
    () => analyzeOrder(baselineOrder),
    [baselineOrder]
  );

  const [fobInput, setFobInput] = useState<string>(
    () => baselineOrder.targetFobPrice
  );
  const [validFob, setValidFob] = useState<string>(
    () => baselineOrder.targetFobPrice
  );
  const [fobError, setFobError] = useState<string | null>(null);

  const [fabricCostInput, setFabricCostInput] = useState<string>(
    () => baselineOrder.fabricCostPerPiece
  );
  const [validFabricCost, setValidFabricCost] = useState<string>(
    () => baselineOrder.fabricCostPerPiece
  );
  const [fabricCostError, setFabricCostError] = useState<string | null>(null);

  const [cmCostInput, setCmCostInput] = useState<string>(
    () => baselineOrder.cmCostPerPiece
  );
  const [validCmCost, setValidCmCost] = useState<string>(
    () => baselineOrder.cmCostPerPiece
  );
  const [cmCostError, setCmCostError] = useState<string | null>(null);

  const [efficiencyInput, setEfficiencyInput] = useState<string>(
    () => baselineOrder.estimatedEfficiencyPercent
  );
  const [validEfficiency, setValidEfficiency] = useState<string>(
    () => baselineOrder.estimatedEfficiencyPercent
  );
  const [efficiencyError, setEfficiencyError] = useState<string | null>(null);

  const [linesInput, setLinesInput] = useState<string>(
    () => baselineOrder.availableLines
  );
  const [validLines, setValidLines] = useState<string>(
    () => baselineOrder.availableLines
  );
  const [linesError, setLinesError] = useState<string | null>(null);

  const [shipmentDateInput, setShipmentDateInput] = useState<string>(
    () => baselineOrder.requiredShipmentDate
  );
  const [validShipmentDate, setValidShipmentDate] = useState<string>(
    () => baselineOrder.requiredShipmentDate
  );
  const [validLeadTimeDays, setValidLeadTimeDays] = useState<string>(
    () => baselineOrder.leadTimeDays
  );
  const [shipmentDateError, setShipmentDateError] = useState<string | null>(
    null
  );

  const handleFobChange = (raw: string) => {
    setFobInput(raw);
    const parsed = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(parsed) || parsed <= 0) {
      setFobError("FOB price must be greater than 0.");
      return;
    }
    setFobError(null);
    setValidFob(String(parsed));
  };

  const handleFabricCostChange = (raw: string) => {
    setFabricCostInput(raw);
    const parsed = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(parsed) || parsed < 0) {
      setFabricCostError("Fabric cost cannot be negative.");
      return;
    }
    setFabricCostError(null);
    setValidFabricCost(String(parsed));
  };

  const handleCmCostChange = (raw: string) => {
    setCmCostInput(raw);
    const parsed = Number(raw);
    if (raw.trim() === "" || !Number.isFinite(parsed) || parsed < 0) {
      setCmCostError("CM cost cannot be negative.");
      return;
    }
    setCmCostError(null);
    setValidCmCost(String(parsed));
  };

  const handleEfficiencyChange = (raw: string) => {
    setEfficiencyInput(raw);
    const parsed = Number(raw);
    if (
      raw.trim() === "" ||
      !Number.isFinite(parsed) ||
      parsed < 1 ||
      parsed > 100
    ) {
      setEfficiencyError("Efficiency must be between 1% and 100%.");
      return;
    }
    setEfficiencyError(null);
    setValidEfficiency(String(Math.round(parsed)));
  };

  const handleLinesChange = (raw: string) => {
    setLinesInput(raw);
    const parsed = Number(raw);
    if (
      raw.trim() === "" ||
      !Number.isFinite(parsed) ||
      !Number.isInteger(parsed) ||
      parsed < 1 ||
      parsed > ANALYSIS_THRESHOLDS.factoryLinesTotal
    ) {
      setLinesError(
        `Lines must be a whole number between 1 and ${ANALYSIS_THRESHOLDS.factoryLinesTotal}.`
      );
      return;
    }
    setLinesError(null);
    setValidLines(String(parsed));
  };

  const handleShipmentDateChange = (raw: string) => {
    setShipmentDateInput(raw);
    if (!raw) {
      setShipmentDateError("Required shipment date cannot be empty.");
      return;
    }
    const windowDays = computeDaysBetween(
      baselineOrder.productionStartDate,
      raw
    );
    const leadDays = computeDaysBetween(baselineOrder.orderDate, raw);
    if (
      windowDays === null ||
      windowDays <= 0 ||
      leadDays === null ||
      leadDays <= 0
    ) {
      setShipmentDateError(
        `Shipment date must be after production start (${baselineOrder.productionStartDate}).`
      );
      return;
    }
    setShipmentDateError(null);
    setValidShipmentDate(raw);
    setValidLeadTimeDays(String(leadDays));
  };

  const handleShiftShipmentDays = (daysDelta: number) => {
    const baseForShift = validShipmentDate || baselineOrder.requiredShipmentDate;
    const nextDate = shiftIsoDate(baseForShift, daysDelta);
    handleShipmentDateChange(nextDate);
  };

  const simulatedOrder: NewOrderFormData = useMemo(() => {
    const baseEfficiency = Number(baselineOrder.estimatedEfficiencyPercent);
    const simEfficiencyNum = Number(validEfficiency);
    const baseLines = Number(baselineOrder.availableLines);
    const simLinesNum = Number(validLines);
    const baseDailyCapacity = Number(baselineOrder.requiredCapacityPerDay);

    const isCapacityAdjusted =
      validEfficiency !== baselineOrder.estimatedEfficiencyPercent ||
      validLines !== baselineOrder.availableLines;

    const simFactor =
      Number.isFinite(baseEfficiency) &&
      baseEfficiency > 0 &&
      Number.isFinite(simEfficiencyNum) &&
      simEfficiencyNum > 0 &&
      Number.isFinite(baseLines) &&
      baseLines > 0 &&
      Number.isFinite(simLinesNum) &&
      simLinesNum > 0
        ? (simEfficiencyNum / baseEfficiency) * (simLinesNum / baseLines)
        : 1;

    const scaledDailyCapacity =
      isCapacityAdjusted &&
      simFactor < 1 &&
      Number.isFinite(baseDailyCapacity) &&
      baseDailyCapacity > 0
        ? String(Math.max(1, Math.round(baseDailyCapacity * simFactor)))
        : baselineOrder.requiredCapacityPerDay;

    return {
      ...baselineOrder,
      targetFobPrice: validFob,
      fabricCostPerPiece: validFabricCost,
      cmCostPerPiece: validCmCost,
      estimatedEfficiencyPercent: validEfficiency,
      availableLines: validLines,
      requiredCapacityPerDay: scaledDailyCapacity,
      requiredShipmentDate: validShipmentDate,
      leadTimeDays: validLeadTimeDays,
    };
  }, [
    baselineOrder,
    validFob,
    validFabricCost,
    validCmCost,
    validEfficiency,
    validLines,
    validShipmentDate,
    validLeadTimeDays,
  ]);

  const simulatedAnalysis = useMemo(
    () => analyzeOrder(simulatedOrder),
    [simulatedOrder]
  );

  const hasChanges =
    fobInput !== baselineOrder.targetFobPrice ||
    fabricCostInput !== baselineOrder.fabricCostPerPiece ||
    cmCostInput !== baselineOrder.cmCostPerPiece ||
    efficiencyInput !== baselineOrder.estimatedEfficiencyPercent ||
    linesInput !== baselineOrder.availableLines ||
    shipmentDateInput !== baselineOrder.requiredShipmentDate;

  const handleResetToOriginal = () => {
    setFobInput(baselineOrder.targetFobPrice);
    setValidFob(baselineOrder.targetFobPrice);
    setFobError(null);

    setFabricCostInput(baselineOrder.fabricCostPerPiece);
    setValidFabricCost(baselineOrder.fabricCostPerPiece);
    setFabricCostError(null);

    setCmCostInput(baselineOrder.cmCostPerPiece);
    setValidCmCost(baselineOrder.cmCostPerPiece);
    setCmCostError(null);

    setEfficiencyInput(baselineOrder.estimatedEfficiencyPercent);
    setValidEfficiency(baselineOrder.estimatedEfficiencyPercent);
    setEfficiencyError(null);

    setLinesInput(baselineOrder.availableLines);
    setValidLines(baselineOrder.availableLines);
    setLinesError(null);

    setShipmentDateInput(baselineOrder.requiredShipmentDate);
    setValidShipmentDate(baselineOrder.requiredShipmentDate);
    setValidLeadTimeDays(baselineOrder.leadTimeDays);
    setShipmentDateError(null);
  };

  const contextQuery =
    isViewingHistorical && historyId
      ? `?historyId=${encodeURIComponent(historyId)}`
      : "";

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <SlidersHorizontal size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              What-If Simulator
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Adjust FOB, fabric, CM, efficiency, knit lines, and shipment date
              using the live ORDORA analysis engine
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
            onClick={() => navigate(`/dashboard/negotiation${contextQuery}`)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
          >
            <MessageSquareMore size={15} />
            Negotiate
          </button>

          <button
            type="button"
            onClick={handleResetToOriginal}
            disabled={!hasChanges}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:text-sm"
          >
            <RotateCcw size={15} />
            Reset to Original Values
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
              Requested historical order record could not be found. Simulating
              with the {isSubmittedOrder ? "latest submitted order" : "sample scenario"}.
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
              No submitted order found in this session. Simulating against the
              labeled Meghna Knitwear sample scenario (mock factory
              assumptions).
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

      {/* Original Scenario Summary */}
      <BaselineOrderSummary
        baseline={baselineAnalysis}
        isSubmittedOrder={isSubmittedOrder}
        isHistoricalOrder={isViewingHistorical}
      />

      {/* Interactive Simulator Controls (FOB, Fabric, CM, Efficiency, Lines, Schedule) */}
      <SimulatorControlsPanel
        baseline={baselineAnalysis}
        simulated={simulatedAnalysis}
        fobInput={fobInput}
        fobError={fobError}
        onFobChange={handleFobChange}
        fabricCostInput={fabricCostInput}
        fabricCostError={fabricCostError}
        onFabricCostChange={handleFabricCostChange}
        cmCostInput={cmCostInput}
        cmCostError={cmCostError}
        onCmCostChange={handleCmCostChange}
        efficiencyInput={efficiencyInput}
        efficiencyError={efficiencyError}
        onEfficiencyChange={handleEfficiencyChange}
        linesInput={linesInput}
        linesError={linesError}
        onLinesChange={handleLinesChange}
        shipmentDateInput={shipmentDateInput}
        shipmentDateError={shipmentDateError}
        onShipmentDateChange={handleShipmentDateChange}
        onShiftShipmentDays={handleShiftShipmentDays}
      />

      {/* Modified Scenario Warnings & Risk Guard Status */}
      <SimulatorRiskSummary simulated={simulatedAnalysis} />

      {/* Scenario Comparison */}
      <ScenarioComparisonTable
        baseline={baselineAnalysis}
        simulated={simulatedAnalysis}
      />
    </div>
  );
}

export function SimulatorPage() {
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

  const baselineOrder: NewOrderFormData = isViewingHistorical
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
    <SimulatorWorkspace
      key={contextKey}
      baselineOrder={baselineOrder}
      isSubmittedOrder={isSubmittedOrder}
      isViewingHistorical={isViewingHistorical}
      historyId={historicalRecord?.id ?? null}
      invalidHistoryIdRequested={invalidHistoryIdRequested}
    />
  );
}
