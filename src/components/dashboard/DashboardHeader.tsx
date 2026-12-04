import { Calendar, ChevronDown, Factory, MapPin, Menu } from "lucide-react";
import { FACTORY_PROFILE, REPORTING_PERIODS } from "../../data/mockDashboardData";
import type { ReportingPeriodId } from "../../types/dashboard";

interface DashboardHeaderProps {
  selectedPeriod: ReportingPeriodId;
  onPeriodChange: (period: ReportingPeriodId) => void;
  onOpenMobileMenu: () => void;
}

export function DashboardHeader({
  selectedPeriod,
  onPeriodChange,
  onOpenMobileMenu,
}: DashboardHeaderProps) {
  const activePeriod =
    REPORTING_PERIODS.find((p) => p.id === selectedPeriod) ?? REPORTING_PERIODS[0];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="flex flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        {/* Left: Mobile toggle + Greeting + Factory Info */}
        <div className="flex items-start gap-3 sm:items-center">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="mt-0.5 rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-xs hover:bg-slate-50 hover:text-slate-900 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                Good morning, Nusrat.
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/15">
                <Factory size={12} />
                {FACTORY_PROFILE.factoryName}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} className="text-slate-400" />
                {FACTORY_PROFILE.location}
              </span>
              <span className="hidden text-slate-300 sm:inline">•</span>
              <span className="text-slate-500">
                Reporting Window: {activePeriod.dateRange}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Period Selector + User Profile */}
        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          {/* Reporting Period Selector */}
          <div className="relative min-w-0 max-w-full">
            <label htmlFor="reporting-period-select" className="sr-only">
              Reporting Period
            </label>
            <Calendar
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-blue-600"
            />
            <select
              id="reporting-period-select"
              value={selectedPeriod}
              onChange={(e) => onPeriodChange(e.target.value as ReportingPeriodId)}
              className="max-w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-9 text-xs font-semibold text-slate-800 shadow-xs transition hover:border-blue-300 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
            >
              {REPORTING_PERIODS.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-xs">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-slate-900 text-xs font-bold text-white">
              {FACTORY_PROFILE.ownerInitials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold leading-tight text-slate-900">
                {FACTORY_PROFILE.ownerName}
              </p>
              <p className="text-[11px] leading-tight text-slate-500">
                {FACTORY_PROFILE.ownerRole}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
