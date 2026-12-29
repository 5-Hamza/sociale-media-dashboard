"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  ActivityIcon,
  EyeIcon,
  HeartIcon,
  UsersIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { EngagementBarChart } from "@/components/charts/engagement-bar-chart";
import { FollowerGrowthChart } from "@/components/charts/follower-growth-chart";
import { ImpressionsLineChart } from "@/components/charts/impressions-line-chart";
import { PlatformBarsChart } from "@/components/charts/platform-bars-chart";
import { PlatformMixChart } from "@/components/charts/platform-mix-chart";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { CsvExportButton } from "@/components/dashboard/csv-export-button";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PeriodFilter } from "@/components/dashboard/period-filter";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { TopPostsTable } from "@/components/dashboard/top-posts-table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { DEFAULT_QUERY } from "@/lib/analytics";
import type {
  AnalyticsQuery,
  AnalyticsSnapshot,
  Platform,
} from "@/lib/data/types";
import {
  formatInteger,
  formatLongDate,
  formatPercent,
  formatSignedInteger,
  formatSignedPercent,
} from "@/lib/format";
import { analyticsQueryOptions } from "@/lib/query";

type DashboardAppProps = {
  initialSnapshot: AnalyticsSnapshot;
};

function queriesMatch(a: AnalyticsQuery, b: AnalyticsQuery): boolean {
  return (
    a.period === b.period &&
    (a.from ?? "") === (b.from ?? "") &&
    (a.to ?? "") === (b.to ?? "") &&
    [...a.platforms].sort().join(",") === [...b.platforms].sort().join(",")
  );
}

/**
 * Coquille interactive du tableau de bord.
 * L'instantané initial vient du Server Component ; TanStack Query
 * prend ensuite le relais dès qu'un filtre change.
 */
export function DashboardApp({ initialSnapshot }: DashboardAppProps) {
  const [query, setQuery] = useState<AnalyticsQuery>(initialSnapshot.query);
  const isDefault = queriesMatch(query, initialSnapshot.query);

  const { data, isFetching, error } = useQuery({
    ...analyticsQueryOptions(query),
    initialData: isDefault ? initialSnapshot : undefined,
    placeholderData: keepPreviousData,
  });

  const snapshot = data ?? initialSnapshot;

  const kpiCards = useMemo(
    () => [
      {
        label: "Abonnés",
        value: snapshot.kpis.followers,
        format: formatInteger,
        deltaLabel: `${formatSignedInteger(snapshot.kpis.followerGrowth)} · ${formatSignedPercent(snapshot.kpis.followerGrowthPct)}`,
        deltaPositive: snapshot.kpis.followerGrowth >= 0,
        icon: UsersIcon,
        testId: "kpi-followers",
      },
      {
        label: "Taux d'engagement",
        value: snapshot.kpis.engagementRate,
        format: formatPercent,
        deltaLabel: `${formatSignedPercent(snapshot.kpis.engagementRateDelta)} vs période préc.`,
        deltaPositive: snapshot.kpis.engagementRateDelta >= 0,
        icon: HeartIcon,
        testId: "kpi-engagement",
      },
      {
        label: "Impressions",
        value: snapshot.kpis.impressions,
        format: formatInteger,
        deltaLabel: `${formatSignedPercent(snapshot.kpis.impressionsDeltaPct)} vs période préc.`,
        deltaPositive: snapshot.kpis.impressionsDeltaPct >= 0,
        icon: EyeIcon,
        testId: "kpi-impressions",
      },
      {
        label: "Engagements",
        value: snapshot.kpis.engagements,
        format: formatInteger,
        deltaLabel: `${formatSignedPercent(snapshot.kpis.engagementsDeltaPct)} vs période préc.`,
        deltaPositive: snapshot.kpis.engagementsDeltaPct >= 0,
        icon: ActivityIcon,
        testId: "kpi-engagements",
      },
    ],
    [snapshot],
  );

  function togglePlatform(platform: Platform) {
    setQuery((current) => {
      const exists = current.platforms.includes(platform);
      const next = exists
        ? current.platforms.filter((item) => item !== platform)
        : [...current.platforms, platform];
      return {
        ...current,
        platforms: next.length > 0 ? next : current.platforms,
      };
    });
  }

  return (
    <SidebarProvider>
      <AppSidebar
        platforms={query.platforms}
        onTogglePlatform={togglePlatform}
      />
      <SidebarInset>
        <header className="sticky top-0 z-20 flex flex-col gap-3 border-b bg-background/90 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <SidebarTrigger data-testid="sidebar-trigger" />
            <Separator orientation="vertical" className="hidden h-5 sm:block" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
                  Tableau de bord social
                </h1>
                <Badge variant="secondary">Données mockées</Badge>
                {isFetching ? (
                  <Badge variant="outline" data-testid="fetching-badge">
                    Actualisation…
                  </Badge>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground">
                Maison Rive · données au {formatLongDate(snapshot.asOf)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <CsvExportButton snapshot={snapshot} />
            </div>
          </div>
          <PeriodFilter
            query={query}
            range={snapshot.range}
            onChange={setQuery}
          />
        </header>

        <main className="flex flex-1 flex-col gap-5 px-4 py-5 md:px-6">
          {error ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error.message}
            </p>
          ) : null}

          <section
            id="overview"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            {kpiCards.map((card) => (
              <KpiCard key={card.testId} {...card} />
            ))}
          </section>

          <section
            id="audience"
            className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]"
          >
            <FollowerGrowthChart
              data={snapshot.followerSeries}
              platforms={query.platforms}
            />
            <div id="mix">
              <PlatformMixChart data={snapshot.platformShare} />
            </div>
          </section>

          <section
            id="engagement"
            className="grid gap-4 xl:grid-cols-2"
          >
            <EngagementBarChart
              data={snapshot.engagementSeries}
              platforms={query.platforms}
            />
            <ImpressionsLineChart data={snapshot.impressionSeries} />
          </section>

          <section>
            <PlatformBarsChart data={snapshot.platformBars} />
          </section>

          <TopPostsTable posts={snapshot.topPosts} />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export { DEFAULT_QUERY };
