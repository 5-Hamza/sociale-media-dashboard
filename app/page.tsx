import { DashboardApp } from "@/components/dashboard/dashboard-app";
import { DEFAULT_QUERY, getAnalyticsSnapshot } from "@/lib/analytics";

/**
 * Page d'accueil : Server Component.
 * Charge l'instantané 30 jours côté serveur, puis hydrate le tableau de bord client.
 */
export default async function HomePage() {
  const initialSnapshot = await getAnalyticsSnapshot(DEFAULT_QUERY);
  return <DashboardApp initialSnapshot={initialSnapshot} />;
}
