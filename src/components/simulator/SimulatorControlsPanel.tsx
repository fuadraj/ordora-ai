import {
  CalendarClock,
  DollarSign,
  Factory,
  Gauge,
  Layers,
  Scissors,
} from "lucide-react";
import type { OrderAnalysisResult } from "../../types/orderAnalysis";
import { ANALYSIS_THRESHOLDS } from "../../utils/orderAnalysisEngine";
import { RecommendationBadge } from "./RecommendationBadge";

interface SimulatorControlsPanelProps {
  baseline: OrderAnalysisResult;
  simulated: OrderAnalysisResult;
  fobInput: string;
  fobError: string | null;
  onFobChange: (value: string) => void;
  fabricCostInput: string;
  fabricCostError: string | null;
  onFabricCostChange: (value: string) => void;
  cmCostInput: string;
  cmCostError: string | null;
  onCmCostChange: (value: string) => void;
  efficiencyInput: string;
  efficiencyError: string | null;
  onEfficiencyChange: (value: string) => void;
  linesInput: string;
  linesError: string | null;
  onLinesChange: (value: string) => void;
  shipmentDateInput: string;
  shipmentDateError: string | null;
  onShipmentDateChange: (value: string) => void;
  onShiftShipmentDays: (daysDelta: number) => void;
}

export function SimulatorControlsPanel({
  baseline,
  simulated,
  fobInput,
  fobError,
  onFobChange,
  fabricCostInput,
  fabricCostError,
  onFabricCostChange,
  cmCostInput,
  cmCostError,
  onCmCostChange,
  efficiencyInput,
  efficiencyError,
  onEfficiencyChange,
  linesInput,
  linesError,
  onLinesChange,
  shipmentDateInput,
  shipmentDateError,
  onShipmentDateChange,
  onShiftShipmentDays,
}: SimulatorControlsPanelProps) {
  const baseProf = baseline.profitability;
  const simProf = simulated.profitability;
  const simProd = simulated.production;
  const symbol = simProf.currencySymbol;

  const baseFob = baseProf.targetFobPerPiece;
  const minFobSlider = Math.max(0.5, Number((baseFob * 0.5).toFixed(2)));
  const maxFobSlider = Math.max(
    minFobSlider + 1,
    Number((baseFob * 1.6).toFixed(2))
  );
  const clampedFobSlider = Math.min(
    maxFobSlider,
    Math.max(minFobSlider, simProf.targetFobPerPiece)
  );

  const baseFabric = baseProf.fabricCostPerPiece;
  const maxFabricSlider = Math.max(5, Number((baseFabric * 2).toFixed(2)));
  const clampedFabricSlider = Math.min(
    maxFabricSlider,
    Math.max(0, simProf.fabricCostPerPiece)
  );

  const baseCm = baseProf.cmCostPerPiece;
  const maxCmSlider = Math.max(3, Number((baseCm * 2.5).toFixed(2)));
  const clampedCmSlider = Math.min(
    maxCmSlider,
    Math.max(0, simProf.cmCostPerPiece)
  );

  const clampedEfficiencySlider = Math.min(
    100,
    Math.max(25, simProd.estimatedEfficiencyPercent)
  );

  const maxFactoryLines = ANALYSIS_THRESHOLDS.factoryLinesTotal;
  const clampedLinesSlider = Math.min(
    maxFactoryLines,
    Math.max(1, simProd.availableLines)
  );

  const deliveryDimension = simulated.dimensions.find(
    (d) => d.id === "deliveryFeasibility"
  );
  const capacityDimension = simulated.dimensions.find(
    (d) => d.id === "productionCapacity"
  );

  const fixedOtherCosts =
    simProf.accessoriesCostPerPiece + simProf.otherCostPerPiece;

  const formatMoney = (val: number, decimals = 0) => {
    const rounded = Number(val.toFixed(decimals));
    const isNegative = rounded < 0;
    return `${isNegative ? "-" : ""}${symbol}${Math.abs(rounded).toLocaleString(
      "en-US",
      {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }
    )}`;
  };

  const fobDelta = simProf.targetFobPerPiece - baseFob;
  const fabricDelta = simProf.fabricCostPerPiece - baseFabric;
  const cmDelta = simProf.cmCostPerPiece - baseCm;
  const effDelta =
    simProd.estimatedEfficiencyPercent -
    baseline.production.estimatedEfficiencyPercent;
  const linesDelta = simProd.availableLines - baseline.production.availableLines;
  const leadTimeDelta = simProd.leadTimeDays - baseline.production.leadTimeDays;

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {/* 1. FOB Price Simulator */}
      <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              FOB Price Simulator
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Test buyer price negotiations ({simProf.currency}/pc)
            </p>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <DollarSign size={18} />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sim-fob-input"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Target FOB Price ({symbol})
            </label>
            <span
              className={`text-xs font-semibold tabular-nums ${
                fobDelta > 0
                  ? "text-emerald-700"
                  : fobDelta < 0
                    ? "text-rose-600"
                    : "text-slate-500"
              }`}
            >
              {fobDelta === 0
                ? "Original"
                : `${fobDelta > 0 ? "+" : "-"}${symbol}${Math.abs(fobDelta).toFixed(2)}/pc`}
            </span>
          </div>

          <input
            type="range"
            aria-label="Target FOB Price Slider"
            min={minFobSlider}
            max={maxFobSlider}
            step={0.05}
            value={clampedFobSlider}
            onChange={(e) => onFobChange(e.target.value)}
            className="h-2 w-full cursor-pointer accent-blue-600"
          />

          <input
            id="sim-fob-input"
            type="number"
            min={0.01}
            step={0.05}
            value={fobInput}
            onChange={(e) => onFobChange(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
              fobError
                ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white focus:ring-blue-500/20"
            }`}
          />

          {fobError && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {fobError}
            </p>
          )}
        </div>

        <dl className="mt-5 flex-1 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Order Value</dt>
            <dd className="font-bold text-slate-900 tabular-nums">
              {formatMoney(simProf.totalEstimatedOrderValue)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Profit per Unit</dt>
            <dd
              className={`font-semibold tabular-nums ${
                simProf.profitPerUnit >= 0
                  ? "text-emerald-700"
                  : "text-rose-600"
              }`}
            >
              {formatMoney(simProf.profitPerUnit, 2)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Profit Margin</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">
              {simProf.profitMarginPercent.toFixed(1)}%
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Total Est. Profit</dt>
            <dd
              className={`font-bold tabular-nums ${
                simProf.totalEstimatedNetProfit >= 0
                  ? "text-emerald-700"
                  : "text-rose-600"
              }`}
            >
              {formatMoney(simProf.totalEstimatedNetProfit)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <dt className="text-slate-500">Decision & Score</dt>
            <dd>
              <RecommendationBadge
                recommendation={simulated.recommendation}
                score={simulated.overallScore}
              />
            </dd>
          </div>
        </dl>
      </section>

      {/* 2. Fabric Cost Simulator */}
      <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Fabric Cost Simulator
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Model yarn or knit fabric cost shifts ({simProf.currency}/pc)
            </p>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Layers size={18} />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sim-fabric-input"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Fabric Cost / Piece ({symbol})
            </label>
            <span
              className={`text-xs font-semibold tabular-nums ${
                fabricDelta < 0
                  ? "text-emerald-700"
                  : fabricDelta > 0
                    ? "text-rose-600"
                    : "text-slate-500"
              }`}
            >
              {fabricDelta === 0
                ? "Original"
                : `${fabricDelta > 0 ? "+" : "-"}${symbol}${Math.abs(fabricDelta).toFixed(2)}/pc`}
            </span>
          </div>

          <input
            type="range"
            aria-label="Fabric Cost Slider"
            min={0}
            max={maxFabricSlider}
            step={0.05}
            value={clampedFabricSlider}
            onChange={(e) => onFabricCostChange(e.target.value)}
            className="h-2 w-full cursor-pointer accent-blue-600"
          />

          <input
            id="sim-fabric-input"
            type="number"
            min={0}
            step={0.05}
            value={fabricCostInput}
            onChange={(e) => onFabricCostChange(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
              fabricCostError
                ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white focus:ring-blue-500/20"
            }`}
          />

          {fabricCostError && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {fabricCostError}
            </p>
          )}
        </div>

        <dl className="mt-5 flex-1 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">
              Estimated Unit Cost
              <span className="block text-[10px] text-slate-400">
                Includes {formatMoney(fixedOtherCosts, 2)} Accessories & Other
              </span>
            </dt>
            <dd className="font-bold text-slate-900 tabular-nums">
              {formatMoney(simProf.estimatedUnitCost, 2)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Profit per Unit</dt>
            <dd
              className={`font-semibold tabular-nums ${
                simProf.profitPerUnit >= 0
                  ? "text-emerald-700"
                  : "text-rose-600"
              }`}
            >
              {formatMoney(simProf.profitPerUnit, 2)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Total Est. Profit</dt>
            <dd
              className={`font-bold tabular-nums ${
                simProf.totalEstimatedNetProfit >= 0
                  ? "text-emerald-700"
                  : "text-rose-600"
              }`}
            >
              {formatMoney(simProf.totalEstimatedNetProfit)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Profit Margin</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">
              {simProf.profitMarginPercent.toFixed(1)}%
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <dt className="text-slate-500">Decision & Score</dt>
            <dd>
              <RecommendationBadge
                recommendation={simulated.recommendation}
                score={simulated.overallScore}
              />
            </dd>
          </div>
        </dl>
      </section>

      {/* 3. CM Cost Simulator */}
      <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              CM Cost Simulator
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Model cutting & making cost changes ({simProf.currency}/pc)
            </p>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Scissors size={18} />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sim-cm-input"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              CM Cost / Piece ({symbol})
            </label>
            <span
              className={`text-xs font-semibold tabular-nums ${
                cmDelta < 0
                  ? "text-emerald-700"
                  : cmDelta > 0
                    ? "text-rose-600"
                    : "text-slate-500"
              }`}
            >
              {cmDelta === 0
                ? "Original"
                : `${cmDelta > 0 ? "+" : "-"}${symbol}${Math.abs(cmDelta).toFixed(2)}/pc`}
            </span>
          </div>

          <input
            type="range"
            aria-label="CM Cost Slider"
            min={0}
            max={maxCmSlider}
            step={0.05}
            value={clampedCmSlider}
            onChange={(e) => onCmCostChange(e.target.value)}
            className="h-2 w-full cursor-pointer accent-blue-600"
          />

          <input
            id="sim-cm-input"
            type="number"
            min={0}
            step={0.05}
            value={cmCostInput}
            onChange={(e) => onCmCostChange(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
              cmCostError
                ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white focus:ring-blue-500/20"
            }`}
          />

          {cmCostError && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {cmCostError}
            </p>
          )}
        </div>

        <dl className="mt-5 flex-1 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">
              Estimated Unit Cost
              <span className="block text-[10px] text-slate-400">
                Includes {formatMoney(fixedOtherCosts, 2)} Accessories & Other
              </span>
            </dt>
            <dd className="font-bold text-slate-900 tabular-nums">
              {formatMoney(simProf.estimatedUnitCost, 2)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Profit per Unit</dt>
            <dd
              className={`font-semibold tabular-nums ${
                simProf.profitPerUnit >= 0
                  ? "text-emerald-700"
                  : "text-rose-600"
              }`}
            >
              {formatMoney(simProf.profitPerUnit, 2)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Total Est. Profit</dt>
            <dd
              className={`font-bold tabular-nums ${
                simProf.totalEstimatedNetProfit >= 0
                  ? "text-emerald-700"
                  : "text-rose-600"
              }`}
            >
              {formatMoney(simProf.totalEstimatedNetProfit)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Profit Margin</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">
              {simProf.profitMarginPercent.toFixed(1)}%
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <dt className="text-slate-500">Decision & Score</dt>
            <dd>
              <RecommendationBadge
                recommendation={simulated.recommendation}
                score={simulated.overallScore}
              />
            </dd>
          </div>
        </dl>
      </section>

      {/* 4. Production Efficiency Simulator */}
      <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Production Efficiency Simulator
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Adjust floor efficiency ({simProd.productionComplexity} complexity)
            </p>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Gauge size={18} />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sim-efficiency-input"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Floor Efficiency (%)
            </label>
            <span
              className={`text-xs font-semibold tabular-nums ${
                effDelta > 0
                  ? "text-emerald-700"
                  : effDelta < 0
                    ? "text-rose-600"
                    : "text-slate-500"
              }`}
            >
              {effDelta === 0
                ? "Original"
                : `${effDelta > 0 ? "+" : ""}${effDelta}%`}
            </span>
          </div>

          <input
            type="range"
            aria-label="Production Efficiency Slider"
            min={25}
            max={100}
            step={1}
            value={clampedEfficiencySlider}
            onChange={(e) => onEfficiencyChange(e.target.value)}
            className="h-2 w-full cursor-pointer accent-blue-600"
          />

          <input
            id="sim-efficiency-input"
            type="number"
            min={1}
            max={100}
            step={1}
            value={efficiencyInput}
            onChange={(e) => onEfficiencyChange(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
              efficiencyError
                ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white focus:ring-blue-500/20"
            }`}
          />

          {efficiencyError && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {efficiencyError}
            </p>
          )}
        </div>

        <dl className="mt-5 flex-1 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Est. Daily Capacity</dt>
            <dd className="font-bold text-slate-900 tabular-nums">
              {simProd.estimatedDailyLineOutput.toLocaleString()} pcs/day
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Required Production Days</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">
              {simProd.requiredProductionDays} days
              {simProd.scheduleBufferDays !== null
                ? ` (${simProd.scheduleBufferDays >= 0 ? "+" : ""}${simProd.scheduleBufferDays}d buffer)`
                : ""}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Delivery Feasibility</dt>
            <dd
              className={`font-semibold ${
                deliveryDimension?.riskLevel === "Low"
                  ? "text-emerald-700"
                  : deliveryDimension?.riskLevel === "Medium"
                    ? "text-amber-700"
                    : "text-rose-600"
              }`}
            >
              {deliveryDimension
                ? `${deliveryDimension.status} (${deliveryDimension.score}/100)`
                : "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Risk Level</dt>
            <dd
              className={`font-semibold ${
                simulated.riskLevel === "Low"
                  ? "text-emerald-700"
                  : simulated.riskLevel === "Medium"
                    ? "text-amber-700"
                    : "text-rose-600"
              }`}
            >
              {simulated.riskLevel} Risk
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <dt className="text-slate-500">Recommendation</dt>
            <dd>
              <RecommendationBadge
                recommendation={simulated.recommendation}
                score={simulated.overallScore}
              />
            </dd>
          </div>
        </dl>
      </section>

      {/* 5. Production Line Allocation Simulator */}
      <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Production Line Allocation
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Allocate knit lines (1 – {maxFactoryLines} lines at Meghna Knitwear)
            </p>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Factory size={18} />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sim-lines-input"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Allocated Lines
            </label>
            <span
              className={`text-xs font-semibold tabular-nums ${
                linesDelta > 0
                  ? "text-emerald-700"
                  : linesDelta < 0
                    ? "text-rose-600"
                    : "text-slate-500"
              }`}
            >
              {linesDelta === 0
                ? "Original"
                : `${linesDelta > 0 ? "+" : ""}${linesDelta} line${Math.abs(linesDelta) === 1 ? "" : "s"}`}
            </span>
          </div>

          <input
            type="range"
            aria-label="Production Line Allocation Slider"
            min={1}
            max={maxFactoryLines}
            step={1}
            value={clampedLinesSlider}
            onChange={(e) => onLinesChange(e.target.value)}
            className="h-2 w-full cursor-pointer accent-blue-600"
          />

          <input
            id="sim-lines-input"
            type="number"
            min={1}
            max={maxFactoryLines}
            step={1}
            value={linesInput}
            onChange={(e) => onLinesChange(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
              linesError
                ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white focus:ring-blue-500/20"
            }`}
          />

          {linesError && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {linesError}
            </p>
          )}
        </div>

        <dl className="mt-5 flex-1 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Est. Daily Capacity</dt>
            <dd className="font-bold text-slate-900 tabular-nums">
              {simProd.estimatedDailyLineOutput.toLocaleString()} pcs/day
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Required Daily Pace</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">
              {simProd.requiredDailyCapacity.toLocaleString()} pcs/day
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Capacity Feasibility</dt>
            <dd
              className={`font-semibold ${
                capacityDimension?.riskLevel === "Low"
                  ? "text-emerald-700"
                  : capacityDimension?.riskLevel === "Medium"
                    ? "text-amber-700"
                    : "text-rose-600"
              }`}
            >
              {capacityDimension
                ? `${capacityDimension.status} (${capacityDimension.score}/100)`
                : "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Schedule Buffer</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">
              {simProd.scheduleBufferDays !== null
                ? `${simProd.scheduleBufferDays} days`
                : "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <dt className="text-slate-500">Recommendation</dt>
            <dd>
              <RecommendationBadge
                recommendation={simulated.recommendation}
                score={simulated.overallScore}
              />
            </dd>
          </div>
        </dl>
      </section>

      {/* 6. Delivery Schedule Simulator */}
      <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Delivery Schedule Simulator
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Test Ex-Factory shipment date extensions
            </p>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <CalendarClock size={18} />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="sim-shipment-input"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Required Shipment Date
            </label>
            <span
              className={`text-xs font-semibold tabular-nums ${
                leadTimeDelta > 0
                  ? "text-emerald-700"
                  : leadTimeDelta < 0
                    ? "text-rose-600"
                    : "text-slate-500"
              }`}
            >
              {leadTimeDelta === 0
                ? "Original"
                : `${leadTimeDelta > 0 ? "+" : ""}${leadTimeDelta}d lead time`}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[-3, 3, 7, 14].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => onShiftShipmentDays(delta)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {delta > 0 ? `+${delta}d` : `${delta}d`}
              </button>
            ))}
          </div>

          <input
            id="sim-shipment-input"
            type="date"
            value={shipmentDateInput}
            onChange={(e) => onShipmentDateChange(e.target.value)}
            className={`w-full rounded-xl border px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 ${
              shipmentDateError
                ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white focus:ring-blue-500/20"
            }`}
          />

          {shipmentDateError && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {shipmentDateError}
            </p>
          )}
        </div>

        <dl className="mt-5 flex-1 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Lead Time</dt>
            <dd className="font-bold text-slate-900 tabular-nums">
              {simProd.leadTimeDays} days
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Production Window</dt>
            <dd className="font-semibold text-slate-900 tabular-nums">
              {simProd.availableProductionWindowDays !== null
                ? `${simProd.availableProductionWindowDays} days`
                : "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Schedule Buffer</dt>
            <dd
              className={`font-semibold tabular-nums ${
                simProd.scheduleBufferDays !== null &&
                simProd.scheduleBufferDays < 0
                  ? "text-rose-600"
                  : simProd.scheduleBufferDays !== null &&
                      simProd.scheduleBufferDays < 5
                    ? "text-amber-700"
                    : "text-emerald-700"
              }`}
            >
              {simProd.scheduleBufferDays !== null
                ? `${simProd.scheduleBufferDays} days`
                : "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Delivery Feasibility</dt>
            <dd
              className={`font-semibold ${
                deliveryDimension?.riskLevel === "Low"
                  ? "text-emerald-700"
                  : deliveryDimension?.riskLevel === "Medium"
                    ? "text-amber-700"
                    : "text-rose-600"
              }`}
            >
              {deliveryDimension
                ? `${deliveryDimension.status} (${deliveryDimension.score}/100)`
                : "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
            <dt className="text-slate-500">Recommendation</dt>
            <dd>
              <RecommendationBadge
                recommendation={simulated.recommendation}
                score={simulated.overallScore}
              />
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
