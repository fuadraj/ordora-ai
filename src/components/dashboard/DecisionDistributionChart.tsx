import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { DecisionDistributionItem } from "../../types/dashboard";

interface DecisionDistributionChartProps {
  data: DecisionDistributionItem[];
  totalOrders: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: DecisionDistributionItem;
  }>;
}

function DistributionTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span className="text-xs font-semibold text-slate-900">{item.name}</span>
      </div>
      <p className="mt-1 text-xs text-slate-600">
        <span className="font-bold text-slate-900">{item.value} orders</span> (
        {item.percentage.toFixed(1)}%)
      </p>
    </div>
  );
}

export function DecisionDistributionChart({
  data,
  totalOrders,
}: DecisionDistributionChartProps) {
  return (
    <section className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
      <div>
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">
          Order Decision Distribution
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
          AI feasibility outcome across evaluated buyer inquiries
        </p>
      </div>

      <div className="relative mt-4 h-56 w-full min-w-0">
        <ResponsiveContainer width="100%" height={224}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<DistributionTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Donut Label */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            {totalOrders}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Orders
          </span>
        </div>
      </div>

      {/* Legend Breakdown */}
      <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-4">
        {data.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between text-xs sm:text-sm"
          >
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="font-medium text-slate-700">{item.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900">{item.value}</span>
              <span className="w-12 text-right text-xs text-slate-500">
                ({item.percentage.toFixed(1)}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
