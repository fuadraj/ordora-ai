import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Save,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LiveOrderSummary } from "../components/new-order/LiveOrderSummary";
import {
  BuyerOrderSection,
  MaterialRequirementsSection,
  OrderQuantitySection,
  ProductGarmentSection,
} from "../components/new-order/OrderSectionsPart1";
import {
  CostingSection,
  DeliveryScheduleSection,
  ProductionRequirementsSection,
} from "../components/new-order/OrderSectionsPart2";
import { OrderStepper } from "../components/new-order/OrderStepper";
import {
  OrderSubmissionSuccess,
  ReviewOrderSection,
} from "../components/new-order/ReviewOrderSection";
import {
  INITIAL_NEW_ORDER_DATA,
  NEW_ORDER_STEPS,
  SAMPLE_NEW_ORDER_DATA,
} from "../data/newOrderOptions";
import type {
  NewOrderFormData,
  NewOrderStepIndex,
  ValidationErrors,
} from "../types/newOrder";
import {
  validateAllSections,
  validateStep,
} from "../utils/newOrderValidation";
import { analyzeOrder } from "../utils/orderAnalysisEngine";
import { appendOrderToHistory } from "../utils/orderHistoryStorage";
import { saveSubmittedOrder } from "../utils/submittedOrderStorage";

const DRAFT_STORAGE_KEY = "commitwise_new_order_draft_v1";

function loadInitialDraft(): NewOrderFormData {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return INITIAL_NEW_ORDER_DATA;
    const parsed = JSON.parse(raw) as Partial<NewOrderFormData>;
    return {
      ...INITIAL_NEW_ORDER_DATA,
      ...parsed,
      sizeBreakdown: {
        ...INITIAL_NEW_ORDER_DATA.sizeBreakdown,
        ...(parsed.sizeBreakdown ?? {}),
      },
    };
  } catch {
    return INITIAL_NEW_ORDER_DATA;
  }
}

export function NewOrderPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<NewOrderFormData>(loadInitialDraft);
  const [currentStep, setCurrentStep] = useState<NewOrderStepIndex>(0);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [completedSteps, setCompletedSteps] = useState<Set<NewOrderStepIndex>>(
    () => new Set()
  );
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);

  const activeStepMeta = NEW_ORDER_STEPS[currentStep];

  const handleFieldChange = <K extends keyof NewOrderFormData>(
    field: K,
    value: NewOrderFormData[K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
  };

  const handleScheduleUpdate = (updates: Partial<NewOrderFormData>) => {
    setFormData((prev) => ({
      ...prev,
      ...updates,
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.productionStartDate;
      delete next.requiredShipmentDate;
      delete next.leadTimeDays;
      return next;
    });
  };

  const handleStepSelect = (targetStep: NewOrderStepIndex) => {
    if (targetStep === currentStep) return;

    if (targetStep > currentStep && currentStep < 7) {
      const stepErrors = validateStep(currentStep, formData);
      if (Object.keys(stepErrors).length === 0) {
        setCompletedSteps((prev) => new Set(prev).add(currentStep));
      }
    }

    setErrors({});
    setCurrentStep(targetStep);
  };

  const handleNext = () => {
    if (currentStep < 7) {
      const stepErrors = validateStep(currentStep, formData);
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        return;
      }

      setErrors({});
      setCompletedSteps((prev) => new Set(prev).add(currentStep));
      setCurrentStep((prev) => Math.min(7, prev + 1) as NewOrderStepIndex);
    }
  };

  const handlePrevious = () => {
    setErrors({});
    setCurrentStep((prev) => Math.max(0, prev - 1) as NewOrderStepIndex);
  };

  const handleSaveDraft = () => {
    const timeLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
    } catch {
      // Ignore storage errors in restricted environments; local state badge still updates.
    }

    setLastSavedAt(timeLabel);
  };

  const handleLoadSample = () => {
    setFormData(SAMPLE_NEW_ORDER_DATA);
    setErrors({});
    setCompletedSteps(new Set([0, 1, 2, 3, 4, 5, 6]));
    setLastSavedAt(null);
  };

  const handleReset = () => {
    setFormData(INITIAL_NEW_ORDER_DATA);
    setErrors({});
    setCompletedSteps(new Set());
    setCurrentStep(0);
    setLastSavedAt(null);
    setSubmittedAt(null);

    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleSubmitOrder = () => {
    if (submittedAt) return;

    const result = validateAllSections(formData);
    if (!result.isValid && result.firstInvalidStep !== null) {
      const invalidStep = result.firstInvalidStep;
      setCurrentStep(invalidStep);
      setErrors(result.errorsByStep[invalidStep] ?? {});
      return;
    }

    const timeLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }

    const analysisSnapshot = analyzeOrder(formData);
    const submissionKey = `${formData.poNumber.trim()}-${Date.now()}`;
    saveSubmittedOrder(formData);
    appendOrderToHistory(formData, analysisSnapshot, submissionKey);
    setCompletedSteps(new Set([0, 1, 2, 3, 4, 5, 6, 7]));
    setSubmittedAt(timeLabel);
  };

  if (submittedAt) {
    return (
      <OrderSubmissionSuccess
        data={formData}
        submittedAt={submittedAt}
        onViewAnalysis={() => navigate("/dashboard/analysis")}
        onCreateAnother={handleReset}
        onGoToOverview={() => navigate("/dashboard")}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Page Title & Quick Actions */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            New Order Entry
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Capture buyer inquiry, material, production, and costing details for Meghna Knitwear
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            <Sparkles size={14} />
            Load Sample Order
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
      </section>

      {/* Multi-step Stepper */}
      <OrderStepper
        steps={NEW_ORDER_STEPS}
        currentStep={currentStep}
        completedSteps={completedSteps}
        onSelectStep={handleStepSelect}
      />

      {/* Main 12-Col Form + Live Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="min-w-0 rounded-2xl border border-slate-200/90 bg-white shadow-xs lg:col-span-8">
          {/* Active Section Header */}
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                Section {currentStep + 1} of {NEW_ORDER_STEPS.length}
              </span>
            </div>
            <h3 className="mt-2 text-base font-bold text-slate-900 sm:text-lg">
              {activeStepMeta.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              {activeStepMeta.subtitle}
            </p>
          </div>

          {/* Active Section Body */}
          <div className="p-5 sm:p-6">
            {currentStep === 0 && (
              <BuyerOrderSection
                data={formData}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}
            {currentStep === 1 && (
              <ProductGarmentSection
                data={formData}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}
            {currentStep === 2 && (
              <OrderQuantitySection
                data={formData}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}
            {currentStep === 3 && (
              <MaterialRequirementsSection
                data={formData}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}
            {currentStep === 4 && (
              <ProductionRequirementsSection
                data={formData}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}
            {currentStep === 5 && (
              <CostingSection
                data={formData}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}
            {currentStep === 6 && (
              <DeliveryScheduleSection
                data={formData}
                errors={errors}
                onChange={handleFieldChange}
                onScheduleUpdate={handleScheduleUpdate}
              />
            )}
            {currentStep === 7 && (
              <ReviewOrderSection
                data={formData}
                onEditStep={(step) => {
                  setErrors({});
                  setCurrentStep(step);
                }}
              />
            )}
          </div>

          {/* Form Footer Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                <ArrowLeft size={15} />
                Previous
              </button>

              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 sm:text-sm"
              >
                <Save size={15} />
                Save Draft
              </button>
            </div>

            {currentStep < 7 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-700 sm:text-sm"
              >
                {currentStep === 6 ? "Review Order" : "Next"}
                <ArrowRight size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitOrder}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 sm:text-sm"
              >
                <CheckCircle2 size={15} />
                Submit Order
              </button>
            )}
          </div>
        </section>

        {/* Live Order Summary */}
        <div className="min-w-0 lg:col-span-4">
          <LiveOrderSummary
            data={formData}
            completedSteps={completedSteps}
            lastSavedAt={lastSavedAt}
          />
        </div>
      </div>
    </div>
  );
}
