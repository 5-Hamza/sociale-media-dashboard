"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartFrame } from "@/components/charts/chart-frame";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import type { ImpressionPoint } from "@/lib/data/types";
import { formatCompact, formatShortDate } from "@/lib/format";

type ImpressionsLineChartProps = {
  data: ImpressionPoint[];
};

/**
 * Double courbe impressions / engagements, toutes plateformes filtrées.
 */
export function ImpressionsLineChart({ data }: ImpressionsLineChartProps) {
  return (
    <ChartFrame
      title="Impressions et engagements"
      description="Volume d'attention vs interactions, toutes plateformes retenues."
    >
      <div className="h-[280px] w-full" data-testid="chart-impressions">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={formatShortDate}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              yAxisId="impressions"
              tickFormatter={formatCompact}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <YAxis
              yAxisId="engagements"
              orientation="right"
              tickFormatter={formatCompact}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={42}
            />
            <Tooltip content={<ChartTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
              iconType="circle"
            />
            <Line
              yAxisId="impressions"
              type="monotone"
              dataKey="impressions"
              name="Impressions"
              stroke="var(--chart-impressions)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              yAxisId="engagements"
              type="monotone"
              dataKey="engagements"
              name="Engagements"
              stroke="var(--chart-engagements)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
