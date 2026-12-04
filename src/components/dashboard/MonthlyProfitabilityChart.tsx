import { TrendingUp } from "lucide-react";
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
import { formatUsd } from "../../data/mockDashboardData";
import type {
  MonthlyProfitabilityPoint,
  ReportingPeriodId,
} from "../../types/dashboard";

interface MonthlyProfitabilityChartProps {
  data: MonthlyProfitabilityPoint[];
  selectedPeriod: ReportingPeriodId;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: MonthlyProfitabilityPoint;
  }>;
}

function ProfitabilityTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
        {point.month} 2026
      </p>
      <div className="mt-2 space-y-1 text-xs">
        <div className="flex items-center justify-between gap-5">
          <span className="text-slate-600">Estimated Profit</span>
          <span className="font-bold text-slate-900">
            {formatUsd(point.profit)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-slate-600">Order Revenue</span>
          <span className="font-medium text-slate-800">
            {formatUsd(point.revenue)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-slate-600">Net Margin</span>
          <span className="font-semibold text-emerald-600">
            {point.marginPercent.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
}

const PERIOD_TO_MONTH: Partial<Record<ReportingPeriodId, string>> = {
  "sep-2026": "September",
  "oct-2026": "October",
  "nov-2026": "November",
};

export function MonthlyProfitabilityChart({
  data,
  selectedPeriod,
}: MonthlyProfitabilityChartProps) {
  const highlightedMonth = PERIOD_TO_MONTH[selectedPeriod];
  const totalQuarterProfit = data.reduce((sum, item) => sum + item.profit, 0);

  return (
    <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Monthly Profitability
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Estimated net profit (USD) across September – November 2026
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
          <TrendingUp size={15} />
          <span>Q4 Total: {formatUsd(totalQuarterProfit)}</span>
        </div>
      </div>

      <div className="mt-5 h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height={288}>
          <BarChart
            data={data}
            margin={{ top: 12, right: 16, left: 6, bottom: 16 }}
            barSize={52}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#e2e8f0"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 12, fontWeight: 500 }}
              dy={8}
              label={{
                value: "Reporting Month (2026)",
                position: "insideBottom",
                offset: -10,
                fill: "#64748b",
                fontSize: 11,
                fontWeight: 500,
              }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 12 }}
              tickFormatter={(value: number) => `$${Math.round(value / 1000)}k`}
              width={56}
              label={{
                value: "Profit (USD)",
                angle: -90,
                position: "insideLeft",
                offset: 6,
                style: { textAnchor: "middle", fill: "#64748b", fontSize: 11 },
              }}
            />
            <Tooltip
              content={<ProfitabilityTooltip />}
              cursor={{ fill: "#f1f5f9", radius: 8 }}
            />
            <Bar dataKey="profit" radius={[10, 10, 4, 4]}>
              {data.map((entry) => {
                const isSelected =
                  !highlightedMonth || highlightedMonth === entry.month;
                return (
                  <Cell
                    key={entry.month}
                    fill={isSelected ? "#2563eb" : "#bfdbfe"}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
