/**
 * Types partagés du tableau de bord analytics.
 * Les identifiants de plateforme restent stables pour les filtres, CSV et graphiques.
 */

export const PLATFORMS = ["instagram", "twitter", "linkedin"] as const;

export type Platform = (typeof PLATFORMS)[number];

export const PERIOD_PRESETS = ["7d", "30d", "90d", "custom"] as const;

export type PeriodPreset = (typeof PERIOD_PRESETS)[number];

/** Métadonnées d'affichage d'une plateforme. */
export type PlatformMeta = {
  id: Platform;
  label: string;
  shortLabel: string;
  handle: string;
  color: string;
};

/** Mesure quotidienne agrégée pour une plateforme. */
export type DailyMetric = {
  date: string;
  platform: Platform;
  followers: number;
  followerDelta: number;
  impressions: number;
  engagements: number;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  postsPublished: number;
};

/** Publication individuelle utilisée pour le classement des top posts. */
export type SocialPost = {
  id: string;
  platform: Platform;
  publishedAt: string;
  title: string;
  excerpt: string;
  impressions: number;
  engagements: number;
  engagementRate: number;
  likes: number;
  comments: number;
  shares: number;
};

/** Jeu de données mocké complet, généré de façon déterministe. */
export type MockDataset = {
  asOf: string;
  generatedFrom: string;
  metrics: DailyMetric[];
  posts: SocialPost[];
};

/** Paramètres de requête du tableau de bord. */
export type AnalyticsQuery = {
  period: PeriodPreset;
  from?: string;
  to?: string;
  platforms: Platform[];
};

export type DateRange = {
  from: string;
  to: string;
};

export type KpiSnapshot = {
  followers: number;
  followerGrowth: number;
  followerGrowthPct: number;
  engagementRate: number;
  engagementRateDelta: number;
  impressions: number;
  impressionsDeltaPct: number;
  engagements: number;
  engagementsDeltaPct: number;
};

export type FollowerPoint = {
  date: string;
  instagram: number;
  twitter: number;
  linkedin: number;
  total: number;
};

export type EngagementPoint = {
  date: string;
  instagram: number;
  twitter: number;
  linkedin: number;
};

export type ImpressionPoint = {
  date: string;
  impressions: number;
  engagements: number;
};

export type PlatformShare = {
  platform: Platform;
  label: string;
  followers: number;
  impressions: number;
  engagements: number;
  color: string;
  fill: string;
};

export type PlatformBar = {
  platform: Platform;
  label: string;
  impressions: number;
  engagements: number;
};

/** Instantané prêt à afficher, calculé côté serveur puis hydraté côté client. */
export type AnalyticsSnapshot = {
  query: AnalyticsQuery;
  range: DateRange;
  previousRange: DateRange;
  asOf: string;
  kpis: KpiSnapshot;
  followerSeries: FollowerPoint[];
  engagementSeries: EngagementPoint[];
  impressionSeries: ImpressionPoint[];
  platformShare: PlatformShare[];
  platformBars: PlatformBar[];
  topPosts: SocialPost[];
};
