import { getMockDataset } from "@/lib/data/mock-dataset";
import { PLATFORM_META } from "@/lib/data/platforms";
import type {
  AnalyticsQuery,
  AnalyticsSnapshot,
  DailyMetric,
  DateRange,
  EngagementPoint,
  FollowerPoint,
  ImpressionPoint,
  KpiSnapshot,
  Platform,
  PlatformBar,
  PlatformShare,
  SocialPost,
} from "@/lib/data/types";
import { PLATFORMS } from "@/lib/data/types";

export const DEFAULT_QUERY: AnalyticsQuery = {
  period: "30d",
  platforms: [...PLATFORMS],
};

function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

function daysBetween(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000) + 1;
}

function isIsoDate(value: string | undefined): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

function pctChange(current: number, previous: number): number {
  if (previous === 0) {
    return current === 0 ? 0 : 1;
  }
  return (current - previous) / previous;
}

/** Normalise une requête : plateformes valides, période bornée au jeu mocké. */
export function normalizeQuery(input: Partial<AnalyticsQuery>): AnalyticsQuery {
  const dataset = getMockDataset();
  const platforms = (input.platforms ?? DEFAULT_QUERY.platforms).filter(
    (platform): platform is Platform => PLATFORMS.includes(platform),
  );

  const period = input.period ?? DEFAULT_QUERY.period;
  const query: AnalyticsQuery = {
    period,
    platforms: platforms.length > 0 ? platforms : [...PLATFORMS],
  };

  if (period === "custom") {
    const from = isIsoDate(input.from) ? input.from : dataset.generatedFrom;
    const to = isIsoDate(input.to) ? input.to : dataset.asOf;
    query.from = from <= to ? from : to;
    query.to = from <= to ? to : from;
  }

  return query;
}

export function resolveRange(query: AnalyticsQuery): DateRange {
  const { asOf, generatedFrom } = getMockDataset();

  if (query.period === "custom" && query.from && query.to) {
    return {
      from: query.from < generatedFrom ? generatedFrom : query.from,
      to: query.to > asOf ? asOf : query.to,
    };
  }

  const length = query.period === "7d" ? 7 : query.period === "90d" ? 90 : 30;
  return {
    from: addDays(asOf, -(length - 1)),
    to: asOf,
  };
}

function previousRange(range: DateRange): DateRange {
  const length = daysBetween(range.from, range.to);
  const to = addDays(range.from, -1);
  const from = addDays(to, -(length - 1));
  return { from, to };
}

function inRange(date: string, range: DateRange): boolean {
  return date >= range.from && date <= range.to;
}

function filterMetrics(
  metrics: DailyMetric[],
  range: DateRange,
  platforms: Platform[],
): DailyMetric[] {
  const allowed = new Set(platforms);
  return metrics.filter(
    (metric) => allowed.has(metric.platform) && inRange(metric.date, range),
  );
}

function lastFollowersByPlatform(
  metrics: DailyMetric[],
  platforms: Platform[],
): Record<Platform, number> {
  const result: Record<Platform, number> = {
    instagram: 0,
    twitter: 0,
    linkedin: 0,
  };

  for (const platform of platforms) {
    const rows = metrics.filter((metric) => metric.platform === platform);
    result[platform] = rows.at(-1)?.followers ?? 0;
  }

  return result;
}

function firstFollowersByPlatform(
  metrics: DailyMetric[],
  platforms: Platform[],
): Record<Platform, number> {
  const result: Record<Platform, number> = {
    instagram: 0,
    twitter: 0,
    linkedin: 0,
  };

  for (const platform of platforms) {
    const first = metrics.find((metric) => metric.platform === platform);
    // On reconstitue le stock de début de période à partir du delta du premier jour.
    result[platform] = first ? first.followers - first.followerDelta : 0;
  }

  return result;
}

function sumBy<T>(rows: T[], pick: (row: T) => number): number {
  return rows.reduce((total, row) => total + pick(row), 0);
}

function uniqueDates(metrics: DailyMetric[]): string[] {
  return [...new Set(metrics.map((metric) => metric.date))].sort();
}

function buildKpis(
  current: DailyMetric[],
  previous: DailyMetric[],
  platforms: Platform[],
): KpiSnapshot {
  const currentFollowers = lastFollowersByPlatform(current, platforms);
  const startFollowers = firstFollowersByPlatform(current, platforms);
  const followers = platforms.reduce(
    (total, platform) => total + currentFollowers[platform],
    0,
  );
  const startTotal = platforms.reduce(
    (total, platform) => total + startFollowers[platform],
    0,
  );
  const followerGrowth = followers - startTotal;

  const impressions = sumBy(current, (row) => row.impressions);
  const engagements = sumBy(current, (row) => row.engagements);
  const previousImpressions = sumBy(previous, (row) => row.impressions);
  const previousEngagements = sumBy(previous, (row) => row.engagements);
  const engagementRate = impressions === 0 ? 0 : engagements / impressions;
  const previousRate =
    previousImpressions === 0 ? 0 : previousEngagements / previousImpressions;

  return {
    followers,
    followerGrowth,
    followerGrowthPct: pctChange(followers, startTotal),
    engagementRate,
    engagementRateDelta: engagementRate - previousRate,
    impressions,
    impressionsDeltaPct: pctChange(impressions, previousImpressions),
    engagements,
    engagementsDeltaPct: pctChange(engagements, previousEngagements),
  };
}

function buildFollowerSeries(
  metrics: DailyMetric[],
  platforms: Platform[],
): FollowerPoint[] {
  return uniqueDates(metrics).map((date) => {
    const point: FollowerPoint = {
      date,
      instagram: 0,
      twitter: 0,
      linkedin: 0,
      total: 0,
    };
    for (const platform of platforms) {
      const row = metrics.find(
        (metric) => metric.date === date && metric.platform === platform,
      );
      point[platform] = row?.followers ?? 0;
      point.total += point[platform];
    }
    return point;
  });
}

function buildEngagementSeries(
  metrics: DailyMetric[],
  platforms: Platform[],
): EngagementPoint[] {
  return uniqueDates(metrics).map((date) => {
    const point: EngagementPoint = {
      date,
      instagram: 0,
      twitter: 0,
      linkedin: 0,
    };
    for (const platform of platforms) {
      const row = metrics.find(
        (metric) => metric.date === date && metric.platform === platform,
      );
      point[platform] = row?.engagements ?? 0;
    }
    return point;
  });
}

function buildImpressionSeries(metrics: DailyMetric[]): ImpressionPoint[] {
  return uniqueDates(metrics).map((date) => {
    const rows = metrics.filter((metric) => metric.date === date);
    return {
      date,
      impressions: sumBy(rows, (row) => row.impressions),
      engagements: sumBy(rows, (row) => row.engagements),
    };
  });
}

function buildPlatformShare(
  metrics: DailyMetric[],
  platforms: Platform[],
): PlatformShare[] {
  const last = lastFollowersByPlatform(metrics, platforms);
  return platforms.map((platform) => {
    const rows = metrics.filter((metric) => metric.platform === platform);
    return {
      platform,
      label: PLATFORM_META[platform].label,
      followers: last[platform],
      impressions: sumBy(rows, (row) => row.impressions),
      engagements: sumBy(rows, (row) => row.engagements),
      color: PLATFORM_META[platform].color,
      fill: PLATFORM_META[platform].color,
    };
  });
}

function buildPlatformBars(
  metrics: DailyMetric[],
  platforms: Platform[],
): PlatformBar[] {
  return platforms.map((platform) => {
    const rows = metrics.filter((metric) => metric.platform === platform);
    return {
      platform,
      label: PLATFORM_META[platform].label,
      impressions: sumBy(rows, (row) => row.impressions),
      engagements: sumBy(rows, (row) => row.engagements),
    };
  });
}

function buildTopPosts(
  posts: SocialPost[],
  range: DateRange,
  platforms: Platform[],
): SocialPost[] {
  const allowed = new Set(platforms);
  const eligible = posts.filter(
    (post) => allowed.has(post.platform) && inRange(post.publishedAt, range),
  );

  // On retient les meilleures publications de chaque réseau,
  // puis on reclasse l'ensemble pour garder une lecture multi-plateforme.
  const perPlatform = platforms.flatMap((platform) =>
    eligible
      .filter((post) => post.platform === platform)
      .sort(
        (a, b) =>
          b.engagementRate - a.engagementRate || b.engagements - a.engagements,
      )
      .slice(0, 3),
  );

  return perPlatform
    .sort(
      (a, b) =>
        b.engagementRate - a.engagementRate || b.engagements - a.engagements,
    )
    .slice(0, 8);
}

/**
 * Calcule l'instantané analytics à partir du jeu mocké.
 * Utilisé par le Server Component initial et par la route API.
 */
export function computeAnalyticsSnapshot(
  rawQuery: Partial<AnalyticsQuery> = DEFAULT_QUERY,
): AnalyticsSnapshot {
  const dataset = getMockDataset();
  const query = normalizeQuery(rawQuery);
  const range = resolveRange(query);
  const previous = previousRange(range);
  const currentMetrics = filterMetrics(dataset.metrics, range, query.platforms);
  const previousMetrics = filterMetrics(
    dataset.metrics,
    previous,
    query.platforms,
  );

  return {
    query,
    range,
    previousRange: previous,
    asOf: dataset.asOf,
    kpis: buildKpis(currentMetrics, previousMetrics, query.platforms),
    followerSeries: buildFollowerSeries(currentMetrics, query.platforms),
    engagementSeries: buildEngagementSeries(currentMetrics, query.platforms),
    impressionSeries: buildImpressionSeries(currentMetrics),
    platformShare: buildPlatformShare(currentMetrics, query.platforms),
    platformBars: buildPlatformBars(currentMetrics, query.platforms),
    topPosts: buildTopPosts(dataset.posts, range, query.platforms),
  };
}

/** Chargement initial côté serveur, sans passer par le réseau. */
export async function getAnalyticsSnapshot(
  query: Partial<AnalyticsQuery> = DEFAULT_QUERY,
): Promise<AnalyticsSnapshot> {
  return computeAnalyticsSnapshot(query);
}
