"use client";

import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCountUp } from "@/components/dashboard/use-count-up";
import { cn } from "@/lib/utils";

type KpiCardProps = {
  label: string;
  value: number;
  format: (value: number) => string;
  deltaLabel: string;
  deltaPositive: boolean;
  icon: LucideIcon;
  testId: string;
};

/**
 * Carte KPI avec compteur animé et variation vs période précédente.
 */
export function KpiCard({
  label,
  value,
  format,
  deltaLabel,
  deltaPositive,
  icon: Icon,
  testId,
}: KpiCardProps) {
  const animated = useCountUp(value);

  return (
    <Card
      size="sm"
      className="animate-in fade-in slide-in-from-bottom-2 duration-500"
    >
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <CardTitle className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          {label}
        </CardTitle>
        <span className="rounded-md bg-muted p-1.5 text-muted-foreground">
          <Icon className="size-3.5" />
        </span>
      </CardHeader>
      <CardContent className="space-y-1.5">
        <p
          className="font-heading text-2xl font-semibold tracking-tight tabular-nums"
          data-testid={testId}
        >
          {format(animated)}
        </p>
        <p
          className={cn(
            "text-xs font-medium",
            deltaPositive ? "text-emerald-500" : "text-rose-500",
          )}
        >
          {deltaLabel}
        </p>
      </CardContent>
    </Card>
  );
}
