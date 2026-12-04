import { Check } from "lucide-react";
import type { NewOrderStepIndex, NewOrderStepMeta } from "../../types/newOrder";

interface OrderStepperProps {
  steps: NewOrderStepMeta[];
  currentStep: NewOrderStepIndex;
  completedSteps: Set<NewOrderStepIndex>;
  onSelectStep: (step: NewOrderStepIndex) => void;
}

export function OrderStepper({
  steps,
  currentStep,
  completedSteps,
  onSelectStep,
}: OrderStepperProps) {
  const activeStep = steps[currentStep];
  const progressPercent = Math.round(((currentStep + 1) / steps.length) * 100);

  return (
    <nav
      aria-label="New Order Steps"
      className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5"
    >
      {/* Mobile / Compact Progress Bar */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
              Step {currentStep + 1} of {steps.length}
            </p>
            <p className="mt-0.5 text-sm font-bold text-slate-900">
              {activeStep.title}
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            {progressPercent}%
          </span>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {steps.map((step) => {
            const isActive = step.index === currentStep;
            const isCompleted = completedSteps.has(step.index);
            return (
              <button
                key={step.index}
                type="button"
                onClick={() => onSelectStep(step.index)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs"
                    : isCompleted
                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {isCompleted && !isActive ? <Check size={12} /> : null}
                <span>
                  {step.index + 1}. {step.shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Stepper */}
      <ol className="hidden grid-cols-8 gap-2 lg:grid">
        {steps.map((step) => {
          const isActive = step.index === currentStep;
          const isCompleted = completedSteps.has(step.index);

          return (
            <li key={step.index} className="min-w-0">
              <button
                type="button"
                onClick={() => onSelectStep(step.index)}
                aria-current={isActive ? "step" : undefined}
                className={`flex w-full flex-col items-start rounded-xl border p-2.5 text-left transition ${
                  isActive
                    ? "border-blue-600 bg-blue-50/70 shadow-xs"
                    : isCompleted
                      ? "border-emerald-200 bg-emerald-50/40 hover:border-emerald-300"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      isActive
                        ? "bg-blue-600 text-white"
                        : isCompleted
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {isCompleted && !isActive ? (
                      <Check size={13} />
                    ) : (
                      step.index + 1
                    )}
                  </span>
                </div>
                <span
                  className={`mt-2 truncate text-xs font-semibold ${
                    isActive
                      ? "text-blue-900"
                      : isCompleted
                        ? "text-emerald-900"
                        : "text-slate-700"
                  }`}
                >
                  {step.shortTitle}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
