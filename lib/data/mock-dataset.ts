import { PLATFORM_META } from "@/lib/data/platforms";
import type {
  DailyMetric,
  MockDataset,
  Platform,
  SocialPost,
} from "@/lib/data/types";
import { PLATFORMS } from "@/lib/data/types";

/**
 * Date de référence figée : le jeu mocké reste identique
 * entre le rendu serveur, l'API et les exports CSV.
 */
export const AS_OF_DATE = "2026-12-28";
export const HISTORY_DAYS = 180;

/** Générateur pseudo-aléatoire déterministe (Mulberry32). */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

function weekdayUtc(isoDate: string): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

type PlatformProfile = {
  startFollowers: number;
  baseDailyGrowth: number;
  baseImpressions: number;
  engagementRate: number;
  weekendFactor: number;
  volatility: number;
};

/**
 * Profils réalistes :
 * - Instagram : communauté large, engagement visuel élevé
 * - Twitter / X : impressions volatiles, croissance plus irrégulière
 * - LinkedIn : audience B2B, pics en semaine, week-end plus calme
 */
const PROFILES: Record<Platform, PlatformProfile> = {
  instagram: {
    startFollowers: 128_420,
    baseDailyGrowth: 86,
    baseImpressions: 94_000,
    engagementRate: 0.048,
    weekendFactor: 1.12,
    volatility: 0.16,
  },
  twitter: {
    startFollowers: 86_240,
    baseDailyGrowth: 41,
    baseImpressions: 128_000,
    engagementRate: 0.021,
    weekendFactor: 0.92,
    volatility: 0.28,
  },
  linkedin: {
    startFollowers: 41_780,
    baseDailyGrowth: 29,
    baseImpressions: 36_500,
    engagementRate: 0.037,
    weekendFactor: 0.58,
    volatility: 0.14,
  },
};

const POST_TITLES: Record<Platform, string[]> = {
  instagram: [
    "Lookbook hiver — lumière du studio Rive",
    "Coulisses du shooting céramique",
    "Palette terracotta et lin lavé",
    "Avant / après : atelier rénové",
    "Série portraits des artisans",
    "Détail matière : laine bouillie",
    "Table dressée pour le solstice",
    "Reel : 12 secondes dans l'atelier",
    "Nouvelle collection Brume",
    "Carrousel : 5 accords de couleurs",
    "Story highlight — savoir-faire",
    "Invitation privée showroom Lyon",
  ],
  twitter: [
    "Fil : ce que 18 mois de contenu organique nous ont appris",
    "On ouvre les précommandes Brume à 18h",
    "Le reach n'est pas une stratégie. La rétention, si.",
    "Live demain avec l'équipe produit",
    "Merci pour les 85k — cap sur la communauté",
    "3 erreurs de calendrier éditorial qu'on ne refera plus",
    "Le thread SAV le plus lu du trimestre",
    "Recrutement : lead social media à Paris",
    "Notre grille de réponse en moins de 2h",
    "Pourquoi on a réduit la fréquence de publication",
    "AMA vendredi 12h — posez vos questions",
    "Chiffres de novembre, sans filtre",
  ],
  linkedin: [
    "Comment nous avons structuré la mesure d'engagement B2B",
    "Retour d'expérience : un calendrier éditorial à 3 voix",
    "Le social selling n'est pas un script commercial",
    "Étude interne : le format carrousel vs document",
    "Pourquoi LinkedIn reste notre canal de considération",
    "On recrute un·e analyste social media",
    "Les coulisses d'une campagne employeur",
    "Ce que nos clients demandent vraiment en reporting",
    "Tribune : mesurer l'attention, pas seulement le clic",
    "Partenariat avec l'École des arts décoratifs",
    "Notre playbook de crise en 6 étapes",
    "Bilan RSE : 12 mois d'atelier responsable",
  ],
};

const POST_EXCERPTS: Record<Platform, string[]> = {
  instagram: [
    "Lumière naturelle, matières brutes, et un rythme plus lent.",
    "Chaque pièce passe encore par quatre paires de mains.",
    "On a filmé l'atelier avant l'ouverture, sans mise en scène.",
  ],
  twitter: [
    "Un fil court, des chiffres, et ce qu'on changerait demain.",
    "La conversation a dépassé le tweet original en deux heures.",
    "On répond ici, pas en message privé.",
  ],
  linkedin: [
    "Un retour terrain, avec les limites de la méthode.",
    "Les équipes marketing et vente ont co-écrit ce format.",
    "Les indicateurs suivis chaque lundi matin.",
  ],
};

function campaignBoost(dayIndex: number, platform: Platform): number {
  // Campagne de novembre sur Instagram, pic LinkedIn mi-octobre, incident X début décembre.
  if (platform === "instagram" && dayIndex >= 118 && dayIndex <= 132) {
    return 1.34;
  }
  if (platform === "linkedin" && dayIndex >= 96 && dayIndex <= 104) {
    return 1.27;
  }
  if (platform === "twitter" && dayIndex >= 154 && dayIndex <= 158) {
    return 1.41;
  }
  return 1;
}

function buildDailyMetrics(): DailyMetric[] {
  const random = mulberry32(20261228);
  const startDate = addDays(AS_OF_DATE, -(HISTORY_DAYS - 1));
  const metrics: DailyMetric[] = [];
  const followers: Record<Platform, number> = {
    instagram: PROFILES.instagram.startFollowers,
    twitter: PROFILES.twitter.startFollowers,
    linkedin: PROFILES.linkedin.startFollowers,
  };

  for (let dayIndex = 0; dayIndex < HISTORY_DAYS; dayIndex += 1) {
    const date = addDays(startDate, dayIndex);
    const weekday = weekdayUtc(date);
    const isWeekend = weekday === 0 || weekday === 6;

    for (const platform of PLATFORMS) {
      const profile = PROFILES[platform];
      const weekend = isWeekend ? profile.weekendFactor : 1;
      const boost = campaignBoost(dayIndex, platform);
      const noise = 1 + (random() - 0.5) * 2 * profile.volatility;
      const trend = 1 + dayIndex * 0.00115;

      const impressions = Math.round(
        profile.baseImpressions * weekend * boost * noise * trend,
      );
      const engagementRate = clamp(
        profile.engagementRate * (0.88 + random() * 0.28) * (isWeekend ? 1.04 : 1),
        0.008,
        0.09,
      );
      const engagements = Math.round(impressions * engagementRate);
      const likes = Math.round(engagements * (platform === "linkedin" ? 0.62 : 0.71));
      const comments = Math.round(engagements * (platform === "twitter" ? 0.18 : 0.14));
      const shares = Math.max(0, engagements - likes - comments);
      const clicks = Math.round(impressions * (0.012 + random() * 0.01));

      const growthNoise = (random() - 0.42) * profile.baseDailyGrowth * 0.7;
      const unfollows = platform === "twitter" && random() > 0.82 ? 18 : 0;
      const followerDelta = Math.round(
        profile.baseDailyGrowth * weekend * boost + growthNoise - unfollows,
      );
      followers[platform] = Math.max(0, followers[platform] + followerDelta);

      const postsPublished =
        platform === "linkedin"
          ? isWeekend
            ? 0
            : random() > 0.35
              ? 1
              : 0
          : random() > 0.45
            ? 1
            : random() > 0.82
              ? 2
              : 0;

      metrics.push({
        date,
        platform,
        followers: followers[platform],
        followerDelta,
        impressions,
        engagements,
        likes,
        comments,
        shares,
        clicks,
        postsPublished,
      });
    }
  }

  return metrics;
}

function buildPosts(metrics: DailyMetric[]): SocialPost[] {
  const random = mulberry32(90421);
  const posts: SocialPost[] = [];
  const metricsByKey = new Map(
    metrics.map((metric) => [`${metric.date}:${metric.platform}`, metric]),
  );

  for (const platform of PLATFORMS) {
    const titles = POST_TITLES[platform];
    const excerpts = POST_EXCERPTS[platform];
    let titleIndex = 0;

    for (let dayOffset = HISTORY_DAYS - 1; dayOffset >= 0; dayOffset -= 1) {
      const date = addDays(AS_OF_DATE, -dayOffset);
      const metric = metricsByKey.get(`${date}:${platform}`);
      if (!metric || metric.postsPublished === 0) {
        continue;
      }

      for (let postIndex = 0; postIndex < metric.postsPublished; postIndex += 1) {
        const share = metric.postsPublished === 1 ? 0.72 + random() * 0.2 : 0.38 + random() * 0.2;
        const impressions = Math.round(metric.impressions * share);
        const engagementRate = clamp(
          (metric.engagements / Math.max(metric.impressions, 1)) * (0.9 + random() * 0.35),
          0.006,
          0.12,
        );
        const engagements = Math.round(impressions * engagementRate);
        const likes = Math.round(engagements * 0.7);
        const comments = Math.round(engagements * 0.16);
        const shares = Math.max(0, engagements - likes - comments);
        const title = titles[titleIndex % titles.length];
        titleIndex += 1;

        posts.push({
          id: `${platform}-${date}-${postIndex + 1}`,
          platform,
          publishedAt: date,
          title,
          excerpt: excerpts[Math.floor(random() * excerpts.length)],
          impressions,
          engagements,
          engagementRate,
          likes,
          comments,
          shares,
        });
      }
    }
  }

  return posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

let cachedDataset: MockDataset | null = null;

/**
 * Construit (puis mémorise) le jeu de données mocké.
 * Aucun appel réseau : les API Twitter / Meta / LinkedIn ne sont pas utilisées.
 */
export function getMockDataset(): MockDataset {
  if (cachedDataset) {
    return cachedDataset;
  }

  const metrics = buildDailyMetrics();
  cachedDataset = {
    asOf: AS_OF_DATE,
    generatedFrom: addDays(AS_OF_DATE, -(HISTORY_DAYS - 1)),
    metrics,
    posts: buildPosts(metrics),
  };
  return cachedDataset;
}

export function getPlatformLabel(platform: Platform): string {
  return PLATFORM_META[platform].label;
}
