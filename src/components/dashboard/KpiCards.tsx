import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  DollarSign,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatUsd } from "../../data/mockDashboardData";
import type { KpiSummary } from "../../types/dashboard";

interface KpiCardItem {
  id: string;
  label: string;
  value: string;
  badgeText: string;
  subtitle: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  badgeStyle: string;
}

interface KpiCardsProps {
  kpi: KpiSummary;
}

export function KpiCards({ kpi }: KpiCardsProps) {
  const cards: KpiCardItem[] = [
    {
      id: "total-orders",
      label: "Total Orders",
      value: String(kpi.totalOrders.value),
      badgeText: kpi.totalOrders.change,
      subtitle: kpi.totalOrders.subtitle,
      icon: ClipboardList,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      badgeStyle: "bg-blue-50 text-blue-700",
    },
    {
      id: "accepted-orders",
      label: "Accepted Orders",
      value: String(kpi.acceptedOrders.value),
      badgeText: kpi.acceptedOrders.rate,
      subtitle: kpi.acceptedOrders.subtitle,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      badgeStyle: "bg-emerald-50 text-emerald-700",
    },
    {
      id: "negotiation-required",
      label: "Negotiation Required",
      value: String(kpi.negotiationRequired.value),
      badgeText: kpi.negotiationRequired.share,
      subtitle: kpi.negotiationRequired.subtitle,
      icon: AlertTriangle,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      badgeStyle: "bg-amber-50 text-amber-700",
    },
    {
      id: "estimated-profit",
      label: "Estimated Profit",
      value: formatUsd(kpi.estimatedProfit.value),
      badgeText: kpi.estimatedProfit.margin,
      subtitle: kpi.estimatedProfit.subtitle,
      icon: DollarSign,
      iconBg: "bg-indigo-50",
      iconColor: "text-indigo-600",
      badgeStyle: "bg-indigo-50 text-indigo-700",
    },
  ];

  return (
    <section
      aria-label="Key Performance Indicators"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.id}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-blue-200 hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor}`}
              >
                <Icon size={21} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${card.badgeStyle}`}
              >
                {card.badgeText}
              </span>
              <span className="truncate text-xs text-slate-500">
                {card.subtitle}
              </span>
            </div>
          </article>
        );
      })}
    </section>
  );
}
