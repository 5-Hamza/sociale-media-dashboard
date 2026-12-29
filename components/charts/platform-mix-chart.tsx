"use client";

import {
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  type PieSectorShapeProps,
} from "recharts";
import { ChartFrame } from "@/components/charts/chart-frame";
import { ChartTooltip } from "@/components/charts/chart-tooltip";
import type { PlatformShare } from "@/lib/data/types";
import { formatInteger, formatPercent } from "@/lib/format";

type PlatformMixChartProps = {
  data: PlatformShare[];
};

/**
 * Secteur peint avec la couleur de plateforme.
 * On force `fill` ici : le thème sombre de Recharts 3 peut sinon
 * laisser une part au noir par défaut du SVG.
 */
function PlatformSlice(props: PieSectorShapeProps) {
  const fill =
    (typeof props.payload?.fill === "string" && props.payload.fill) ||
    (typeof props.payload?.color === "string" && props.payload.color) ||
    props.fill;

  return <Sector {...props} fill={fill} stroke="transparent" />;
}

/**
 * Camembert de répartition des abonnés par plateforme.
 */
export function PlatformMixChart({ data }: PlatformMixChartProps) {
  const total = data.reduce((sum, item) => sum + item.followers, 0);

  return (
    <ChartFrame
      title="Répartition des abonnés"
      description="Poids relatif de chaque réseau à la fin de période."
    >
      <div className="h-[280px] w-full" data-testid="chart-mix">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="followers"
              nameKey="label"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={3}
              isAnimationActive={false}
              shape={PlatformSlice}
            />
            <Tooltip
              content={
                <ChartTooltip
                  valueFormatter={(value) =>
                    `${formatInteger(value)} · ${formatPercent(total === 0 ? 0 : value / total)}`
                  }
                />
              }
            />
            <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  );
}
