"use client";

import { useState } from "react";
import { fr } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useIsMobile } from "@/hooks/use-mobile";
import type { AnalyticsQuery, PeriodPreset } from "@/lib/data/types";
import { formatShortDate, parseIsoDate, toIsoDate } from "@/lib/format";

type PeriodFilterProps = {
  query: AnalyticsQuery;
  range: { from: string; to: string };
  onChange: (query: AnalyticsQuery) => void;
};

const PRESETS: Array<{ id: PeriodPreset; label: string }> = [
  { id: "7d", label: "7 j" },
  { id: "30d", label: "30 j" },
  { id: "90d", label: "90 j" },
  { id: "custom", label: "Perso." },
];

/**
 * Filtres de période : 7 / 30 / 90 jours et plage personnalisée.
 * La plage n'est appliquée qu'une fois le début et la fin choisis.
 */
export function PeriodFilter({ query, range, onChange }: PeriodFilterProps) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>();

  const selected: DateRange | undefined =
    draft ??
    (query.period === "custom" && query.from && query.to
      ? { from: parseIsoDate(query.from), to: parseIsoDate(query.to) }
      : { from: parseIsoDate(range.from), to: parseIsoDate(range.to) });

  function applyPreset(period: PeriodPreset) {
    if (period === "custom") {
      setDraft(undefined);
      onChange({
        ...query,
        period: "custom",
        from: range.from,
        to: range.to,
      });
      setOpen(true);
      return;
    }

    setDraft(undefined);
    onChange({
      period,
      platforms: query.platforms,
    });
  }

  function applyCustom(next: DateRange | undefined) {
    setDraft(next);
    if (!next?.from || !next.to) {
      return;
    }

    onChange({
      ...query,
      period: "custom",
      from: toIsoDate(next.from),
      to: toIsoDate(next.to),
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={0}
        value={query.period}
        onValueChange={(value) => {
          if (value) {
            applyPreset(value as PeriodPreset);
          }
        }}
        data-testid="period-filter"
      >
        {PRESETS.map((preset) => (
          <ToggleGroupItem
            key={preset.id}
            value={preset.id}
            data-testid={`period-${preset.id}`}
            aria-label={`Période ${preset.label}`}
          >
            {preset.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <Popover
        open={open}
        onOpenChange={(nextOpen) => {
          setOpen(nextOpen);
          if (!nextOpen) {
            setDraft(undefined);
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="custom-range-trigger"
            className="min-w-40 justify-start"
          >
            <CalendarIcon data-icon="inline-start" />
            {formatShortDate(range.from)} – {formatShortDate(range.to)}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto p-0">
          <Calendar
            mode="range"
            locale={fr}
            resetOnSelect
            numberOfMonths={isMobile ? 1 : 2}
            selected={selected}
            onSelect={applyCustom}
            defaultMonth={parseIsoDate(range.from)}
            disabled={{ after: parseIsoDate("2026-12-28") }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
