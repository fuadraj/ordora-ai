import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AnalysisDimensionResult,
  AnalysisRiskLevel,
  DimensionStatus,
} from "../../types/orderAnalysis";

interface AnalysisDimensionsPanelProps {
  dimensions: AnalysisDimensionResult[];
}

function getStatusBadgeClass(status: DimensionStatus): string {
  switch (status) {
    case "Strong":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Moderate":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Weak":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Critical":
    default:
      return "bg-rose-50 text-rose-700 border-rose-200";
  }
}

function getRiskTextClass(risk: AnalysisRiskLevel): string {
  switch (risk) {
    case "Low":
      return "text-emerald-700";
    case "Medium":
      return "text-amber-700";
    case "High":
      return "text-rose-700";
    case "Unknown":
    default:
      return "text-slate-500";
  }
}

function getBarColor(score: number): string {
  if (score >= 75) return "#2563eb";
  if (score >= 50) return "#f59e0b";
  return "#ef4444";
}

interface DimensionTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: AnalysisDimensionResult;
  }>;
}

const SHORT_AXIS_LABELS: Record<string, string> = {
  "Profitability Analysis": "Profitability",
  "Production Capacity": "Capacity",
  "Material Availability": "Materials",
  "Delivery Feasibility": "Delivery",
  "Order Complexity": "Complexity",
  "Financial Risk": "Financial Risk",
  "Overall Risk Assessment": "Overall Risk",
};

function DimensionTooltip({ active, payload }: DimensionTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="max-w-xs rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <p className="text-xs font-bold text-slate-900">{item.label}</p>
      <p className="mt-1 text-xs text-slate-600">
        Score: <span className="font-bold text-slate-900">{item.score}/100</span>{" "}
        • {item.status} ({item.riskLevel} Risk)
      </p>
    </div>
  );
}

export function AnalysisDimensionsPanel({
  dimensions,
}: AnalysisDimensionsPanelProps) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
            Seven-Dimension Analysis Breakdown
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Transparent deterministic scoring across profitability, factory
            capacity, materials, and delivery
          </p>
        </div>
      </div>

      {/* Responsive Recharts Overview */}
      <div className="mt-5 h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height={256}>
          <BarChart
            data={dimensions}
            layout="vertical"
            margin={{ top: 4, right: 16, left: 2, bottom: 4 }}
            barSize={18}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
              stroke="#e2e8f0"
            />
            <XAxis
              type="number"
              domain={[0, 100]}
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={96}
              tickFormatter={(value: string) =>
                SHORT_AXIS_LABELS[value] ?? value
              }
              tick={{ fill: "#334155", fontSize: 11, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<DimensionTooltip />}
              cursor={{ fill: "#f8fafc" }}
            />
            <Bar dataKey="score" radius={[0, 6, 6, 0]}>
              {dimensions.map((dim) => (
                <Cell key={dim.id} fill={getBarColor(dim.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Dimension Cards */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {dimensions.map((dim) => (
          <article
            key={dim.id}
            className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">{dim.label}</h4>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                    dim.status
                  )}`}
                >
                  {dim.status}
                </span>
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {dim.score}/100
                </span>
              </div>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${dim.score}%`,
                  backgroundColor: getBarColor(dim.score),
                }}
              />
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
              {dim.explanation}
            </p>

            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Weight: {dim.weightPercent}%</span>
              <span className={`font-semibold ${getRiskTextClass(dim.riskLevel)}`}>
                {dim.riskLevel === "Unknown"
                  ? "Risk: Unknown"
                  : `${dim.riskLevel} Risk`}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
