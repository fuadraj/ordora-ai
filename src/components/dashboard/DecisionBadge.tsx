import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import type { OrderDecision } from "../../types/dashboard";

interface DecisionBadgeProps {
  decision: OrderDecision;
}

const DECISION_STYLES: Record<
  OrderDecision,
  {
    wrapper: string;
    icon: typeof CheckCircle2;
  }
> = {
  Accepted: {
    wrapper: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  "Negotiation Required": {
    wrapper: "bg-amber-50 text-amber-700 border-amber-200",
    icon: AlertTriangle,
  },
  Rejected: {
    wrapper: "bg-rose-50 text-rose-700 border-rose-200",
    icon: XCircle,
  },
};

export function DecisionBadge({ decision }: DecisionBadgeProps) {
  const style = DECISION_STYLES[decision];
  const Icon = style.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${style.wrapper}`}
    >
      <Icon size={13} className="shrink-0" />
      {decision}
    </span>
  );
}
