import { computeAnalyticsSnapshot, normalizeQuery } from "@/lib/analytics";
import { PLATFORMS, type PeriodPreset, type Platform } from "@/lib/data/types";
import { PERIOD_PRESETS } from "@/lib/data/types";

/**
 * Route de lecture pour TanStack Query.
 * Les filtres (période, plateformes) arrivent en query string.
 * Aucune API sociale externe n'est appelée.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const periodParam = url.searchParams.get("period") ?? "30d";
  const period = PERIOD_PRESETS.includes(periodParam as PeriodPreset)
    ? (periodParam as PeriodPreset)
    : "30d";

  const platforms = (url.searchParams.get("platforms") ?? PLATFORMS.join(","))
    .split(",")
    .map((value) => value.trim())
    .filter((value): value is Platform => PLATFORMS.includes(value as Platform));

  const snapshot = computeAnalyticsSnapshot(
    normalizeQuery({
      period,
      from: url.searchParams.get("from") ?? undefined,
      to: url.searchParams.get("to") ?? undefined,
      platforms,
    }),
  );

  return Response.json(snapshot);
}
