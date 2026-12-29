"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartFrame } from "@/components/charts/chart-frame";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import type { PlatformBar } from "@/lib/data/types";
import { formatCompact } from "@/lib/format";

type PlatformBarsChartProps = {
  data: PlatformBar[];
};

/**
 * Barres groupées : impressions vs engagements par plateforme.
 * Deux axes Y évitent d'écraser les engagements, bien plus petits.
 */
export function PlatformBarsChart({ data }: PlatformBarsChartProps) {
  return (
    <ChartFrame
      title="Performance par plateforme"
      description="Impressions et engagements cumulés sur la période."
    >
      <div className="h-[280px] w-full" data-testid="chart-platform-bars">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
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
            <Bar
              yAxisId="impressions"
              dataKey="impressions"
              name="Impressions"
              fill="var(--chart-impressions)"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
            <Bar
              yAxisId="engagements"
              dataKey="engagements"
              name="Engagements"
              fill="var(--chart-engagements)"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
