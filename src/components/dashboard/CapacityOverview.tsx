import { Gauge } from "lucide-react";
import type { CapacityDepartmentMetric } from "../../types/dashboard";

interface CapacityOverviewProps {
  capacities: CapacityDepartmentMetric[];
}

function getProgressBarColor(utilization: number, isOverall: boolean): string {
  if (isOverall) {
    return "bg-slate-900";
  }
  if (utilization >= 90) {
    return "bg-amber-500";
  }
  if (utilization >= 80) {
    return "bg-blue-600";
  }
  return "bg-blue-500";
}

function getStatusPillColor(status: CapacityDepartmentMetric["statusLabel"]): string {
  switch (status) {
    case "Near Limit":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "High Load":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Balanced":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "Optimal":
    default:
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
}

export function CapacityOverview({ capacities }: CapacityOverviewProps) {
  return (
    <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Production Capacity Overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Floor utilization across Meghna Knitwear units
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Gauge size={18} />
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {capacities.map((dept) => {
          const isOverall = dept.id === "overall";
          const barColor = getProgressBarColor(dept.utilizationPercent, isOverall);

          return (
            <div
              key={dept.id}
              className={
                isOverall
                  ? "rounded-xl border border-slate-200 bg-slate-50/80 p-3.5"
                  : ""
              }
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm ${
                      isOverall
                        ? "font-bold text-slate-900"
                        : "font-semibold text-slate-800"
                    }`}
                  >
                    {dept.label}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusPillColor(
                      dept.statusLabel
                    )}`}
                  >
                    {dept.statusLabel}
                  </span>
                </div>
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {dept.utilizationPercent}%
                </span>
              </div>

              <div
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={dept.utilizationPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={dept.label}
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${dept.utilizationPercent}%` }}
                />
              </div>

              <p className="mt-1.5 text-xs text-slate-500">
                {dept.allocatedUnits}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
