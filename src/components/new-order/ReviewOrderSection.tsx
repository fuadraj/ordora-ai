import {
  BarChart3,
  CheckCircle2,
  Edit3,
  LayoutDashboard,
  PlusCircle,
} from "lucide-react";
import type { NewOrderFormData, NewOrderStepIndex } from "../../types/newOrder";
import {
  calculateOrderSummary,
  getShortUnitLabel,
} from "../../utils/newOrderValidation";

interface ReviewOrderSectionProps {
  data: NewOrderFormData;
  onEditStep: (step: NewOrderStepIndex) => void;
}

interface ReviewBlockProps {
  title: string;
  stepIndex: NewOrderStepIndex;
  onEdit: (step: NewOrderStepIndex) => void;
  items: Array<{ label: string; value: string }>;
}

function ReviewBlock({ title, stepIndex, onEdit, items }: ReviewBlockProps) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
          {title}
        </h3>
        <button
          type="button"
          onClick={() => onEdit(stepIndex)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50"
        >
          <Edit3 size={12} />
          Edit
        </button>
      </div>
      <dl className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-[11px] font-medium text-slate-400">
              {item.label}
            </dt>
            <dd className="mt-0.5 text-xs font-semibold text-slate-800 sm:text-sm">
              {item.value || "—"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ReviewOrderSection({
  data,
  onEditStep,
}: ReviewOrderSectionProps) {
  const summary = calculateOrderSummary(data);
  const symbol = summary.currencySymbol;
  const shortUnit = getShortUnitLabel(data.unitOfMeasurement);
  const { xs, s, m, l, xl, xxl } = data.sizeBreakdown;

  const sizeSummary = [
    xs ? `XS: ${xs}` : null,
    s ? `S: ${s}` : null,
    m ? `M: ${m}` : null,
    l ? `L: ${l}` : null,
    xl ? `XL: ${xl}` : null,
    xxl ? `XXL: ${xxl}` : null,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <div className="space-y-4">
      <ReviewBlock
        title="1. Buyer & Order Information"
        stepIndex={0}
        onEdit={onEditStep}
        items={[
          { label: "Buyer Name", value: data.buyerName },
          { label: "Buyer Country", value: data.buyerCountry },
          { label: "Buyer Contact / Ref", value: data.buyerContact },
          { label: "PO Number", value: data.poNumber },
          { label: "Order Date", value: data.orderDate },
        ]}
      />

      <ReviewBlock
        title="2. Product & Garment Details"
        stepIndex={1}
        onEdit={onEditStep}
        items={[
          { label: "Garment Type", value: data.garmentType },
          { label: "Product Category", value: data.productCategory },
          { label: "Product / Style Name", value: data.styleName },
          { label: "Fabric Composition", value: data.fabricComposition },
          { label: "GSM", value: data.gsm ? `${data.gsm} GSM` : "" },
          {
            label: "Sample / Reference",
            value: data.sampleDescription || "None specified",
          },
        ]}
      />

      <ReviewBlock
        title="3. Order Quantity"
        stepIndex={2}
        onEdit={onEditStep}
        items={[
          {
            label: "Total Quantity",
            value: summary.quantityNum
              ? data.unitOfMeasurement === "Dozens (dz)"
                ? `${summary.quantityNum.toLocaleString()} ${data.unitOfMeasurement} (${summary.effectivePieces.toLocaleString()} pcs)`
                : `${summary.quantityNum.toLocaleString()} ${data.unitOfMeasurement}`
              : "",
          },
          {
            label: "Size-wise Breakdown",
            value: sizeSummary ? `${sizeSummary} (${shortUnit})` : "Not specified",
          },
        ]}
      />

      <ReviewBlock
        title="4. Material Requirements"
        stepIndex={3}
        onEdit={onEditStep}
        items={[
          {
            label: "Main Fabric Requirement",
            value: data.mainFabricRequirementKg
              ? `${Number(data.mainFabricRequirementKg).toLocaleString()} kg`
              : "",
          },
          { label: "Fabric Availability", value: data.fabricAvailability },
          { label: "Accessories & Trims", value: data.accessoriesAndTrims },
          {
            label: "Special Requirements",
            value: data.specialMaterialRequirements || "None specified",
          },
        ]}
      />

      <ReviewBlock
        title="5. Production Requirements"
        stepIndex={4}
        onEdit={onEditStep}
        items={[
          {
            label: "Available Production Lines",
            value: data.availableLines ? `${data.availableLines} lines` : "",
          },
          {
            label: "Required Daily Capacity",
            value: data.requiredCapacityPerDay
              ? `${Number(data.requiredCapacityPerDay).toLocaleString()} pcs/day`
              : "",
          },
          {
            label: "Estimated Efficiency",
            value: data.estimatedEfficiencyPercent
              ? `${data.estimatedEfficiencyPercent}%`
              : "",
          },
          { label: "Production Complexity", value: data.productionComplexity },
        ]}
      />

      <ReviewBlock
        title="6. Costing"
        stepIndex={5}
        onEdit={onEditStep}
        items={[
          {
            label: `Target FOB (${data.currency})`,
            value: `${symbol}${Number(data.targetFobPrice || 0).toFixed(2)} / pc`,
          },
          {
            label: "Fabric Cost / pc",
            value: `${symbol}${Number(data.fabricCostPerPiece || 0).toFixed(2)}`,
          },
          {
            label: "CM Cost / pc",
            value: `${symbol}${Number(data.cmCostPerPiece || 0).toFixed(2)}`,
          },
          {
            label: "Accessories & Other / pc",
            value: `${symbol}${(
              Number(data.accessoriesCostPerPiece || 0) +
              Number(data.otherCostPerPiece || 0)
            ).toFixed(2)}`,
          },
        ]}
      />

      <ReviewBlock
        title="7. Delivery Schedule"
        stepIndex={6}
        onEdit={onEditStep}
        items={[
          { label: "Production Start Date", value: data.productionStartDate },
          { label: "Required Shipment Date", value: data.requiredShipmentDate },
          {
            label: "Lead Time",
            value: data.leadTimeDays ? `${data.leadTimeDays} days` : "",
          },
        ]}
      />
    </div>
  );
}

interface OrderSubmissionSuccessProps {
  data: NewOrderFormData;
  submittedAt: string;
  onViewAnalysis: () => void;
  onCreateAnother: () => void;
  onGoToOverview: () => void;
}

export function OrderSubmissionSuccess({
  data,
  submittedAt,
  onViewAnalysis,
  onCreateAnother,
  onGoToOverview,
}: OrderSubmissionSuccessProps) {
  const summary = calculateOrderSummary(data);

  return (
    <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-10">
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 size={30} />
        </div>

        <span className="mt-4 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Prototype Order Captured • {submittedAt}
        </span>

        <h2 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
          New Order Recorded Successfully
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Purchase order{" "}
          <span className="font-mono font-semibold text-slate-900">
            {data.poNumber}
          </span>{" "}
          for <span className="font-semibold text-slate-900">{data.buyerName}</span>{" "}
          ({summary.quantityNum.toLocaleString()} {data.unitOfMeasurement}
          {data.unitOfMeasurement === "Dozens (dz)"
            ? ` — ${summary.effectivePieces.toLocaleString()} pcs`
            : ""}
          ) has been
          validated and saved in your local browser session.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-medium text-slate-400">Style</p>
            <p className="mt-0.5 text-xs font-semibold text-slate-800">
              {data.styleName}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-400">
              Est. Order Value
            </p>
            <p className="mt-0.5 text-xs font-bold text-slate-900">
              {summary.currencySymbol}
              {summary.totalOrderValue.toLocaleString("en-US", {
                maximumFractionDigits: 0,
              })}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-slate-400">
              Target Shipment
            </p>
            <p className="mt-0.5 text-xs font-semibold text-slate-800">
              {data.requiredShipmentDate} ({data.leadTimeDays}d)
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onViewAnalysis}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <BarChart3 size={16} />
            View Order Analysis
          </button>

          <button
            type="button"
            onClick={onCreateAnother}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <PlusCircle size={16} />
            Create Another Order
          </button>

          <button
            type="button"
            onClick={onGoToOverview}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <LayoutDashboard size={16} />
            Back to Overview
          </button>
        </div>
      </div>
    </section>
  );
}
