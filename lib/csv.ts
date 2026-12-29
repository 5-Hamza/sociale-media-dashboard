import { PLATFORM_META } from "@/lib/data/platforms";
import type { AnalyticsSnapshot } from "@/lib/data/types";
import { formatPercent } from "@/lib/format";

function escapeCell(value: string | number): string {
  const text = String(value);
  if (/[",\n;]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

function toCsv(rows: Array<Array<string | number>>): string {
  return rows.map((row) => row.map(escapeCell).join(";")).join("\n");
}

/**
 * Construit un CSV multi-sections (KPI, séries, top posts).
 * Séparateur point-virgule + BOM UTF-8 pour Excel en locale FR.
 */
export function buildAnalyticsCsv(snapshot: AnalyticsSnapshot): string {
  const lines: Array<Array<string | number>> = [];

  lines.push(["Pulse — export analytics"]);
  lines.push(["Période", snapshot.range.from, snapshot.range.to]);
  lines.push(["Données au", snapshot.asOf]);
  lines.push([
    "Plateformes",
    snapshot.query.platforms.map((platform) => PLATFORM_META[platform].label).join(", "),
  ]);
  lines.push([]);

  lines.push(["Indicateurs"]);
  lines.push(["Abonnés", snapshot.kpis.followers]);
  lines.push(["Croissance nette", snapshot.kpis.followerGrowth]);
  lines.push(["Taux d'engagement", formatPercent(snapshot.kpis.engagementRate)]);
  lines.push(["Impressions", snapshot.kpis.impressions]);
  lines.push(["Engagements", snapshot.kpis.engagements]);
  lines.push([]);

  lines.push(["Série quotidienne — abonnés"]);
  lines.push(["Date", "Instagram", "Twitter / X", "LinkedIn", "Total"]);
  for (const point of snapshot.followerSeries) {
    lines.push([
      point.date,
      point.instagram,
      point.twitter,
      point.linkedin,
      point.total,
    ]);
  }
  lines.push([]);

  lines.push(["Série quotidienne — impressions et engagements"]);
  lines.push(["Date", "Impressions", "Engagements"]);
  for (const point of snapshot.impressionSeries) {
    lines.push([point.date, point.impressions, point.engagements]);
  }
  lines.push([]);

  lines.push(["Top publications (taux d'engagement)"]);
  lines.push([
    "Date",
    "Plateforme",
    "Titre",
    "Impressions",
    "Engagements",
    "Taux d'engagement",
  ]);
  for (const post of snapshot.topPosts) {
    lines.push([
      post.publishedAt,
      PLATFORM_META[post.platform].label,
      post.title,
      post.impressions,
      post.engagements,
      formatPercent(post.engagementRate),
    ]);
  }

  return `\uFEFF${toCsv(lines)}`;
}

export function downloadAnalyticsCsv(snapshot: AnalyticsSnapshot): void {
  const csv = buildAnalyticsCsv(snapshot);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = `${snapshot.range.from}_${snapshot.range.to}`;
  link.href = url;
  link.download = `pulse-analytics-${stamp}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
