import type { Platform, PlatformMeta } from "@/lib/data/types";

/**
 * Catalogue des plateformes suivies.
 * Les teintes restent saturées pour rester distinctes sur fond sombre comme clair.
 */
export const PLATFORM_META: Record<Platform, PlatformMeta> = {
  instagram: {
    id: "instagram",
    label: "Instagram",
    shortLabel: "IG",
    handle: "@maison.rive",
    color: "#f06292",
  },
  twitter: {
    id: "twitter",
    label: "Twitter / X",
    shortLabel: "X",
    handle: "@maisonrive",
    color: "#8bb4ff",
  },
  linkedin: {
    id: "linkedin",
    label: "LinkedIn",
    shortLabel: "in",
    handle: "Maison Rive",
    color: "#4fc3f7",
  },
};

export const PLATFORM_LIST = Object.values(PLATFORM_META);
