import { CalendarClock, DollarSign, Factory, Info } from "lucide-react";
import type {
  OperationalTermsRecommendation,
  PricingStrategy,
} from "../../types/negotiation";

interface PricingStrategyCardProps {
  pricing: PricingStrategy;
  operationalTerms: OperationalTermsRecommendation;
}

export function PricingStrategyCard({
  pricing,
  operationalTerms,
}: PricingStrategyCardProps) {
  const symbol = pricing.currencySymbol;

  const formatMoney = (val: number, decimals = 0) =>
    `${val < 0 ? "-" : ""}${symbol}${Math.abs(val).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
            Recommended Buyer Terms
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Price, delivery schedule, and production line recommendations
          </p>
        </div>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <DollarSign size={18} />
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Current FOB
          </dt>
          <dd className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
            {formatMoney(pricing.currentFobPrice, 2)}
          </dd>
          <dd className="mt-0.5 text-[11px] text-slate-500">Buyer offer / pc</dd>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-amber-800">
            Min. Acceptable FOB
          </dt>
          <dd className="mt-1 text-lg font-bold text-amber-900 tabular-nums">
            {formatMoney(pricing.minimumAcceptableFobPrice, 2)}
          </dd>
          <dd className="mt-0.5 text-[11px] text-amber-700">
            {pricing.minimumMarginFloorPercent}% floor margin
          </dd>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-blue-800">
            Recommended Target FOB
          </dt>
          <dd className="mt-1 text-lg font-bold text-blue-900 tabular-nums">
            {formatMoney(pricing.recommendedTargetFobPrice, 2)}
          </dd>
          <dd className="mt-0.5 text-[11px] font-semibold text-blue-700">
            {pricing.fobIncreaseNeeded > 0.009
              ? `+${formatMoney(pricing.fobIncreaseNeeded, 2)}/pc uplift`
              : "Meets or exceeds target"}
          </dd>
        </div>
      </dl>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5">
        <div>
          <p className="text-[11px] font-medium text-emerald-800">
            Expected Margin at Target FOB
          </p>
          <p className="mt-0.5 text-base font-bold text-emerald-900 tabular-nums">
            {pricing.expectedMarginAtTargetPercent.toFixed(1)}%
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-emerald-800">
            Expected Net Profit at Target
          </p>
          <p className="mt-0.5 text-base font-bold text-emerald-900 tabular-nums">
            {formatMoney(pricing.expectedNetProfitAtTarget)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <CalendarClock size={14} className="text-blue-600" />
            Delivery Recommendation
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            {operationalTerms.deliverySummary}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <Factory size={14} className="text-blue-600" />
            Production Recommendation
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            {operationalTerms.productionSummary}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
          <Info size={14} className="text-blue-600" />
          Pricing Assumptions
        </div>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600">
          {pricing.assumptions.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
