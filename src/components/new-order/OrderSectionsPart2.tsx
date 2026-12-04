import {
  ORDER_CURRENCIES,
  PRODUCTION_COMPLEXITY_OPTIONS,
} from "../../data/newOrderOptions";
import type { NewOrderFormData, ValidationErrors } from "../../types/newOrder";
import { computeDaysBetween } from "../../utils/newOrderValidation";
import { getInputClassName } from "./fieldStyles";
import { FormField } from "./FormField";

interface SectionProps {
  data: NewOrderFormData;
  errors: ValidationErrors;
  onChange: <K extends keyof NewOrderFormData>(
    field: K,
    value: NewOrderFormData[K]
  ) => void;
}

export function ProductionRequirementsSection({
  data,
  errors,
  onChange,
}: SectionProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FormField
        id="availableLines"
        label="Available Production Lines"
        required
        error={errors.availableLines}
        hint="Meghna Knitwear capacity: up to 18 lines"
      >
        <input
          id="availableLines"
          type="number"
          min={1}
          max={18}
          value={data.availableLines}
          onChange={(e) => onChange("availableLines", e.target.value)}
          placeholder="e.g. 6"
          className={getInputClassName(Boolean(errors.availableLines))}
        />
      </FormField>

      <FormField
        id="requiredCapacityPerDay"
        label="Required Production Capacity (pcs / day)"
        required
        error={errors.requiredCapacityPerDay}
      >
        <input
          id="requiredCapacityPerDay"
          type="number"
          min={1}
          value={data.requiredCapacityPerDay}
          onChange={(e) => onChange("requiredCapacityPerDay", e.target.value)}
          placeholder="e.g. 1250"
          className={getInputClassName(Boolean(errors.requiredCapacityPerDay))}
        />
      </FormField>

      <FormField
        id="estimatedEfficiencyPercent"
        label="Estimated Production Efficiency (%)"
        required
        error={errors.estimatedEfficiencyPercent}
        hint="Target floor efficiency (1 – 100%)"
      >
        <input
          id="estimatedEfficiencyPercent"
          type="number"
          min={1}
          max={100}
          value={data.estimatedEfficiencyPercent}
          onChange={(e) =>
            onChange("estimatedEfficiencyPercent", e.target.value)
          }
          placeholder="e.g. 74"
          className={getInputClassName(
            Boolean(errors.estimatedEfficiencyPercent)
          )}
        />
      </FormField>

      <FormField
        id="productionComplexity"
        label="Production Complexity"
        required
      >
        <select
          id="productionComplexity"
          value={data.productionComplexity}
          onChange={(e) =>
            onChange(
              "productionComplexity",
              e.target.value as NewOrderFormData["productionComplexity"]
            )
          }
          className={getInputClassName(false)}
        >
          {PRODUCTION_COMPLEXITY_OPTIONS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </FormField>
    </div>
  );
}

export function CostingSection({ data, errors, onChange }: SectionProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FormField id="currency" label="Currency" required>
        <select
          id="currency"
          value={data.currency}
          onChange={(e) =>
            onChange(
              "currency",
              e.target.value as NewOrderFormData["currency"]
            )
          }
          className={getInputClassName(false)}
        >
          {ORDER_CURRENCIES.map((curr) => (
            <option key={curr} value={curr}>
              {curr}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        id="targetFobPrice"
        label={`Target FOB Price per Piece (${data.currency})`}
        required
        error={errors.targetFobPrice}
      >
        <input
          id="targetFobPrice"
          type="number"
          min={0.01}
          step="0.01"
          value={data.targetFobPrice}
          onChange={(e) => onChange("targetFobPrice", e.target.value)}
          placeholder="e.g. 4.10"
          className={getInputClassName(Boolean(errors.targetFobPrice))}
        />
      </FormField>

      <FormField
        id="fabricCostPerPiece"
        label={`Estimated Fabric Cost / Piece (${data.currency})`}
        required
        error={errors.fabricCostPerPiece}
      >
        <input
          id="fabricCostPerPiece"
          type="number"
          min={0}
          step="0.01"
          value={data.fabricCostPerPiece}
          onChange={(e) => onChange("fabricCostPerPiece", e.target.value)}
          placeholder="e.g. 1.95"
          className={getInputClassName(Boolean(errors.fabricCostPerPiece))}
        />
      </FormField>

      <FormField
        id="cmCostPerPiece"
        label={`Estimated CM Cost / Piece (${data.currency})`}
        required
        error={errors.cmCostPerPiece}
      >
        <input
          id="cmCostPerPiece"
          type="number"
          min={0}
          step="0.01"
          value={data.cmCostPerPiece}
          onChange={(e) => onChange("cmCostPerPiece", e.target.value)}
          placeholder="e.g. 0.95"
          className={getInputClassName(Boolean(errors.cmCostPerPiece))}
        />
      </FormField>

      <FormField
        id="accessoriesCostPerPiece"
        label={`Accessories Cost / Piece (${data.currency})`}
        required
        error={errors.accessoriesCostPerPiece}
      >
        <input
          id="accessoriesCostPerPiece"
          type="number"
          min={0}
          step="0.01"
          value={data.accessoriesCostPerPiece}
          onChange={(e) => onChange("accessoriesCostPerPiece", e.target.value)}
          placeholder="e.g. 0.32"
          className={getInputClassName(Boolean(errors.accessoriesCostPerPiece))}
        />
      </FormField>

      <FormField
        id="otherCostPerPiece"
        label={`Other Estimated Costs / Piece (${data.currency})`}
        error={errors.otherCostPerPiece}
        hint="Optional: testing, washing, local transport, overhead"
      >
        <input
          id="otherCostPerPiece"
          type="number"
          min={0}
          step="0.01"
          value={data.otherCostPerPiece}
          onChange={(e) => onChange("otherCostPerPiece", e.target.value)}
          placeholder="e.g. 0.18"
          className={getInputClassName(Boolean(errors.otherCostPerPiece))}
        />
      </FormField>
    </div>
  );
}

interface DeliveryScheduleProps extends SectionProps {
  onScheduleUpdate: (updates: Partial<NewOrderFormData>) => void;
}

export function DeliveryScheduleSection({
  data,
  errors,
  onChange,
  onScheduleUpdate,
}: DeliveryScheduleProps) {
  const handleDateChange = (
    field: "productionStartDate" | "requiredShipmentDate",
    value: string
  ) => {
    const nextOrderDate = data.orderDate;
    const nextShipment =
      field === "requiredShipmentDate" ? value : data.requiredShipmentDate;

    const autoLeadDays = computeDaysBetween(nextOrderDate, nextShipment);
    if (autoLeadDays !== null && autoLeadDays > 0) {
      onScheduleUpdate({
        [field]: value,
        leadTimeDays: String(autoLeadDays),
      });
    } else {
      onChange(field, value);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FormField
        id="productionStartDate"
        label="Production Start Date"
        required
        error={errors.productionStartDate}
        hint={
          data.orderDate
            ? `Must be on or after Order Date (${data.orderDate})`
            : undefined
        }
      >
        <input
          id="productionStartDate"
          type="date"
          value={data.productionStartDate}
          onChange={(e) =>
            handleDateChange("productionStartDate", e.target.value)
          }
          className={getInputClassName(Boolean(errors.productionStartDate))}
        />
      </FormField>

      <FormField
        id="requiredShipmentDate"
        label="Required Shipment Date"
        required
        error={errors.requiredShipmentDate}
        hint="Buyer Ex-Factory target date"
      >
        <input
          id="requiredShipmentDate"
          type="date"
          value={data.requiredShipmentDate}
          onChange={(e) =>
            handleDateChange("requiredShipmentDate", e.target.value)
          }
          className={getInputClassName(Boolean(errors.requiredShipmentDate))}
        />
      </FormField>

      <FormField
        id="leadTimeDays"
        label="Lead Time (Days)"
        required
        error={errors.leadTimeDays}
        hint="Auto-calculated from Order Date to Required Shipment Date (editable)"
      >
        <input
          id="leadTimeDays"
          type="number"
          min={1}
          value={data.leadTimeDays}
          onChange={(e) => onChange("leadTimeDays", e.target.value)}
          placeholder="e.g. 51"
          className={getInputClassName(Boolean(errors.leadTimeDays))}
        />
      </FormField>
    </div>
  );
}
