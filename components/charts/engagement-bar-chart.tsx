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
import { PLATFORM_META } from "@/lib/data/platforms";
import type { EngagementPoint, Platform } from "@/lib/data/types";
import { formatCompact, formatShortDate } from "@/lib/format";

type EngagementBarChartProps = {
  data: EngagementPoint[];
  platforms: Platform[];
};

/**
 * Histogramme empilé des engagements quotidiens.
 * Permet de comparer le poids de chaque réseau jour après jour.
 */
export function EngagementBarChart({
  data,
  platforms,
}: EngagementBarChartProps) {
  return (
    <ChartFrame
      title="Engagement quotidien"
      description="Likes, commentaires et partages agrégés par jour."
    >
      <div className="h-[280px] w-full" data-testid="chart-engagement">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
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
              tickFormatter={formatCompact}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={48}
            />
            <Tooltip content={<ChartTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
              iconType="circle"
            />
            {platforms.map((platform) => (
              <Bar
                key={platform}
                dataKey={platform}
                name={PLATFORM_META[platform].label}
                stackId="engagement"
                fill={PLATFORM_META[platform].color}
                radius={platform === platforms.at(-1) ? [3, 3, 0, 0] : 0}
                maxBarSize={28}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
