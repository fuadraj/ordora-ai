import {
  FABRIC_AVAILABILITY_OPTIONS,
  GARMENT_TYPES,
  ORDER_UNITS,
  PRODUCT_CATEGORIES,
} from "../../data/newOrderOptions";
import type {
  NewOrderFormData,
  SizeBreakdown,
  ValidationErrors,
} from "../../types/newOrder";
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

export function BuyerOrderSection({ data, errors, onChange }: SectionProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FormField
        id="buyerName"
        label="Buyer Name"
        required
        error={errors.buyerName}
      >
        <input
          id="buyerName"
          type="text"
          value={data.buyerName}
          onChange={(e) => onChange("buyerName", e.target.value)}
          placeholder="e.g. H&M Conscious"
          className={getInputClassName(Boolean(errors.buyerName))}
        />
      </FormField>

      <FormField
        id="buyerCountry"
        label="Buyer Country"
        required
        error={errors.buyerCountry}
      >
        <input
          id="buyerCountry"
          type="text"
          value={data.buyerCountry}
          onChange={(e) => onChange("buyerCountry", e.target.value)}
          placeholder="e.g. Sweden"
          className={getInputClassName(Boolean(errors.buyerCountry))}
        />
      </FormField>

      <div className="sm:col-span-2">
        <FormField
          id="buyerContact"
          label="Buyer Contact / Reference"
          required
          error={errors.buyerContact}
        >
          <input
            id="buyerContact"
            type="text"
            value={data.buyerContact}
            onChange={(e) => onChange("buyerContact", e.target.value)}
            placeholder="e.g. Merchandiser name, email, or sourcing office ref"
            className={getInputClassName(Boolean(errors.buyerContact))}
          />
        </FormField>
      </div>

      <FormField
        id="poNumber"
        label="Purchase Order Number"
        required
        error={errors.poNumber}
      >
        <input
          id="poNumber"
          type="text"
          value={data.poNumber}
          onChange={(e) => onChange("poNumber", e.target.value)}
          placeholder="e.g. PO-HM-2026-8841"
          className={getInputClassName(Boolean(errors.poNumber))}
        />
      </FormField>

      <FormField
        id="orderDate"
        label="Order Date"
        required
        error={errors.orderDate}
      >
        <input
          id="orderDate"
          type="date"
          value={data.orderDate}
          onChange={(e) => onChange("orderDate", e.target.value)}
          className={getInputClassName(Boolean(errors.orderDate))}
        />
      </FormField>
    </div>
  );
}

export function ProductGarmentSection({
  data,
  errors,
  onChange,
}: SectionProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FormField
        id="garmentType"
        label="Garment Type"
        required
        error={errors.garmentType}
      >
        <select
          id="garmentType"
          value={data.garmentType}
          onChange={(e) => onChange("garmentType", e.target.value)}
          className={getInputClassName(Boolean(errors.garmentType))}
        >
          <option value="">Select garment type</option>
          {GARMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </FormField>

      <FormField
        id="productCategory"
        label="Product Category"
        required
        error={errors.productCategory}
      >
        <select
          id="productCategory"
          value={data.productCategory}
          onChange={(e) => onChange("productCategory", e.target.value)}
          className={getInputClassName(Boolean(errors.productCategory))}
        >
          <option value="">Select product category</option>
          {PRODUCT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </FormField>

      <div className="sm:col-span-2">
        <FormField
          id="styleName"
          label="Product / Style Name"
          required
          error={errors.styleName}
        >
          <input
            id="styleName"
            type="text"
            value={data.styleName}
            onChange={(e) => onChange("styleName", e.target.value)}
            placeholder="e.g. Nordic Organic Relaxed Tee"
            className={getInputClassName(Boolean(errors.styleName))}
          />
        </FormField>
      </div>

      <FormField
        id="fabricComposition"
        label="Fabric Composition"
        required
        error={errors.fabricComposition}
      >
        <input
          id="fabricComposition"
          type="text"
          value={data.fabricComposition}
          onChange={(e) => onChange("fabricComposition", e.target.value)}
          placeholder="e.g. 100% Combed Cotton Single Jersey"
          className={getInputClassName(Boolean(errors.fabricComposition))}
        />
      </FormField>

      <FormField
        id="gsm"
        label="GSM (Fabric Weight)"
        required
        error={errors.gsm}
        hint="Typical knitwear range: 140 – 380 GSM"
      >
        <input
          id="gsm"
          type="number"
          min={60}
          max={800}
          value={data.gsm}
          onChange={(e) => onChange("gsm", e.target.value)}
          placeholder="e.g. 180"
          className={getInputClassName(Boolean(errors.gsm))}
        />
      </FormField>

      <div className="sm:col-span-2">
        <FormField
          id="sampleDescription"
          label="Available Sample / Reference Description"
          hint="Optional: proto sample status, wash reference, or tech-pack notes"
        >
          <textarea
            id="sampleDescription"
            rows={3}
            value={data.sampleDescription}
            onChange={(e) => onChange("sampleDescription", e.target.value)}
            placeholder="e.g. Approved proto sample v2, bio-polish finish, woven neck tape"
            className={getInputClassName(false)}
          />
        </FormField>
      </div>
    </div>
  );
}

const SIZE_LABELS: Array<{ key: keyof SizeBreakdown; label: string }> = [
  { key: "xs", label: "XS" },
  { key: "s", label: "S" },
  { key: "m", label: "M" },
  { key: "l", label: "L" },
  { key: "xl", label: "XL" },
  { key: "xxl", label: "XXL" },
];

export function OrderQuantitySection({ data, errors, onChange }: SectionProps) {
  const totalQtyNum = Number(data.totalQuantity);
  const breakdownSum = SIZE_LABELS.reduce((sum, { key }) => {
    const num = Number(data.sizeBreakdown[key]);
    return sum + (Number.isFinite(num) && num > 0 ? num : 0);
  }, 0);

  const handleSizeChange = (key: keyof SizeBreakdown, value: string) => {
    onChange("sizeBreakdown", {
      ...data.sizeBreakdown,
      [key]: value,
    });
  };

  const handleAutoDistribute = () => {
    if (!Number.isFinite(totalQtyNum) || totalQtyNum <= 0) return;
    const total = Math.round(totalQtyNum);
    // Standard garment export ratio: XS 8%, S 18%, M 30%, L 26%, XL 12%, XXL 6%
    const xs = Math.round(total * 0.08);
    const s = Math.round(total * 0.18);
    const m = Math.round(total * 0.3);
    const l = Math.round(total * 0.26);
    const xl = Math.round(total * 0.12);
    const xxl = Math.max(0, total - (xs + s + m + l + xl));

    onChange("sizeBreakdown", {
      xs: String(xs),
      s: String(s),
      m: String(m),
      l: String(l),
      xl: String(xl),
      xxl: String(xxl),
    });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id="totalQuantity"
          label="Total Order Quantity"
          required
          error={errors.totalQuantity}
        >
          <input
            id="totalQuantity"
            type="number"
            min={1}
            value={data.totalQuantity}
            onChange={(e) => onChange("totalQuantity", e.target.value)}
            placeholder="e.g. 25000"
            className={getInputClassName(Boolean(errors.totalQuantity))}
          />
        </FormField>

        <FormField
          id="unitOfMeasurement"
          label="Unit of Measurement"
          required
        >
          <select
            id="unitOfMeasurement"
            value={data.unitOfMeasurement}
            onChange={(e) =>
              onChange(
                "unitOfMeasurement",
                e.target.value as NewOrderFormData["unitOfMeasurement"]
              )
            }
            className={getInputClassName(false)}
          >
            {ORDER_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
              Size-wise Quantity Breakdown <span className="text-rose-500">*</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Allocated:{" "}
              <span className="font-semibold text-slate-800">
                {breakdownSum.toLocaleString()}
              </span>
              {Number.isFinite(totalQtyNum) && totalQtyNum > 0
                ? ` / ${totalQtyNum.toLocaleString()}`
                : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAutoDistribute}
            disabled={!Number.isFinite(totalQtyNum) || totalQtyNum <= 0}
            className="rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Auto-distribute Ratio
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {SIZE_LABELS.map(({ key, label }) => (
            <div key={key}>
              <label
                htmlFor={`size-${key}`}
                className="block text-[11px] font-semibold uppercase text-slate-500"
              >
                {label}
              </label>
              <input
                id={`size-${key}`}
                type="number"
                min={0}
                value={data.sizeBreakdown[key]}
                onChange={(e) => handleSizeChange(key, e.target.value)}
                placeholder="0"
                className={`mt-1 ${getInputClassName(Boolean(errors.sizeBreakdown))}`}
              />
            </div>
          ))}
        </div>

        {errors.sizeBreakdown && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-rose-600">
            {errors.sizeBreakdown}
          </p>
        )}
      </div>
    </div>
  );
}

export function MaterialRequirementsSection({
  data,
  errors,
  onChange,
}: SectionProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FormField
        id="mainFabricRequirementKg"
        label="Main Fabric Requirement (kg)"
        required
        error={errors.mainFabricRequirementKg}
        hint="Total grey/finished knit fabric required including wastage"
      >
        <input
          id="mainFabricRequirementKg"
          type="number"
          min={1}
          step="0.1"
          value={data.mainFabricRequirementKg}
          onChange={(e) => onChange("mainFabricRequirementKg", e.target.value)}
          placeholder="e.g. 5750"
          className={getInputClassName(Boolean(errors.mainFabricRequirementKg))}
        />
      </FormField>

      <FormField
        id="fabricAvailability"
        label="Fabric Availability"
        required
      >
        <select
          id="fabricAvailability"
          value={data.fabricAvailability}
          onChange={(e) =>
            onChange(
              "fabricAvailability",
              e.target.value as NewOrderFormData["fabricAvailability"]
            )
          }
          className={getInputClassName(false)}
        >
          {FABRIC_AVAILABILITY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </FormField>

      <div className="sm:col-span-2">
        <FormField
          id="accessoriesAndTrims"
          label="Accessories and Trims"
          required
          error={errors.accessoriesAndTrims}
        >
          <textarea
            id="accessoriesAndTrims"
            rows={2}
            value={data.accessoriesAndTrims}
            onChange={(e) => onChange("accessoriesAndTrims", e.target.value)}
            placeholder="e.g. Woven main label, care label, hangtag, recycled polybag, 5-ply carton"
            className={getInputClassName(Boolean(errors.accessoriesAndTrims))}
          />
        </FormField>
      </div>

      <div className="sm:col-span-2">
        <FormField
          id="specialMaterialRequirements"
          label="Special Material Requirements"
          hint="Optional: compliance certifications, enzyme wash, nominated yarn mill, or testing"
        >
          <textarea
            id="specialMaterialRequirements"
            rows={2}
            value={data.specialMaterialRequirements}
            onChange={(e) =>
              onChange("specialMaterialRequirements", e.target.value)
            }
            placeholder="e.g. OEKO-TEX Standard 100 certification and Azo-free reactive dyeing"
            className={getInputClassName(false)}
          />
        </FormField>
      </div>
    </div>
  );
}
