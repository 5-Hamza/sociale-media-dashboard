import { queryOptions } from "@tanstack/react-query";
import type { AnalyticsQuery, AnalyticsSnapshot } from "@/lib/data/types";

/** Clé stable pour TanStack Query, alignée entre serveur et client. */
export function analyticsQueryKey(query: AnalyticsQuery) {
  return [
    "analytics",
    query.period,
    query.from ?? "",
    query.to ?? "",
    [...query.platforms].sort().join(","),
  ] as const;
}

async function fetchAnalytics(query: AnalyticsQuery): Promise<AnalyticsSnapshot> {
  const params = new URLSearchParams({
    period: query.period,
    platforms: query.platforms.join(","),
  });

  if (query.period === "custom" && query.from && query.to) {
    params.set("from", query.from);
    params.set("to", query.to);
  }

  const response = await fetch(`/api/analytics?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Impossible de charger les statistiques.");
  }
  return response.json() as Promise<AnalyticsSnapshot>;
}

export function analyticsQueryOptions(query: AnalyticsQuery) {
  return queryOptions({
    queryKey: analyticsQueryKey(query),
    queryFn: () => fetchAnalytics(query),
    staleTime: 30_000,
  });
}
