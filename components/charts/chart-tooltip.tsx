"use client";

import { formatInteger, formatShortDate } from "@/lib/format";

type TooltipEntry = {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
};

type ChartTooltipProps = {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  valueFormatter?: (value: number) => string;
};

/**
 * Infobulle commune aux graphiques Recharts.
 * Affiche la date en français et les séries avec leur pastille de couleur.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter = formatInteger,
}: ChartTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const heading =
    typeof label === "string" && /^\d{4}-\d{2}-\d{2}$/.test(label)
      ? formatShortDate(label)
      : String(label ?? "");

  return (
    <div className="min-w-40 rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
      {heading ? (
        <p className="mb-1.5 font-medium text-foreground">{heading}</p>
      ) : null}
      <ul className="space-y-1">
        {payload.map((entry) => {
          const numeric = Number(entry.value ?? 0);
          return (
            <li
              key={String(entry.dataKey ?? entry.name)}
              className="flex items-center justify-between gap-4"
            >
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                {entry.name}
              </span>
              <span className="font-medium tabular-nums text-foreground">
                {valueFormatter(numeric)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
