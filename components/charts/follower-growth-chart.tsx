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
import { PLATFORM_META } from "@/lib/data/platforms";
import type { FollowerPoint, Platform } from "@/lib/data/types";
import { formatCompact, formatShortDate } from "@/lib/format";

type FollowerGrowthChartProps = {
  data: FollowerPoint[];
  platforms: Platform[];
};

/**
 * Courbes de croissance nette depuis le début de période.
 * On évite le stock brut : des audiences de tailles très différentes
 * rendaient les variations quotidiennes illisibles sur un axe commun.
 */
export function FollowerGrowthChart({
  data,
  platforms,
}: FollowerGrowthChartProps) {
  const baseline = data[0];
  const growthData = data.map((point) => {
    const next: FollowerPoint = {
      date: point.date,
      instagram: 0,
      twitter: 0,
      linkedin: 0,
      total: 0,
    };

    for (const platform of platforms) {
      const gained = point[platform] - (baseline?.[platform] ?? point[platform]);
      next[platform] = gained;
      next.total += gained;
    }

    return next;
  });

  return (
    <ChartFrame
      title="Croissance des abonnés"
      description="Gain net depuis le premier jour de la période, par plateforme."
    >
      <div className="h-[280px] w-full" data-testid="chart-followers">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={growthData}
            margin={{ top: 12, right: 8, left: 0, bottom: 0 }}
          >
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
              <Line
                key={platform}
                type="monotone"
                dataKey={platform}
                name={PLATFORM_META[platform].label}
                stroke={PLATFORM_META[platform].color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
