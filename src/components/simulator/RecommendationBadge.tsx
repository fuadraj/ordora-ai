import { AlertTriangle, CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import type { AnalysisRecommendation } from "../../types/orderAnalysis";

interface RecommendationBadgeProps {
  recommendation: AnalysisRecommendation;
  score?: number;
}

const BADGE_MAP: Record<
  AnalysisRecommendation,
  { classes: string; icon: typeof CheckCircle2 }
> = {
  ACCEPT: {
    classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  NEGOTIATE: {
    classes: "bg-amber-50 text-amber-700 border-amber-200",
    icon: AlertTriangle,
  },
  REJECT: {
    classes: "bg-rose-50 text-rose-700 border-rose-200",
    icon: XCircle,
  },
  "INSUFFICIENT DATA": {
    classes: "bg-slate-100 text-slate-700 border-slate-200",
    icon: ShieldAlert,
  },
};

export function RecommendationBadge({
  recommendation,
  score,
}: RecommendationBadgeProps) {
  const { classes, icon: Icon } = BADGE_MAP[recommendation];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap ${classes}`}
    >
      <Icon size={13} className="shrink-0" />
      <span>{recommendation}</span>
      {typeof score === "number" && (
        <span className="font-semibold opacity-80">({score}/100)</span>
      )}
    </span>
  );
}
