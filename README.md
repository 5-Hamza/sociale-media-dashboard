# Pulse — tableau de bord analytics réseaux sociaux

Tableau de bord front-end pour suivre l'audience, l'engagement et les impressions sur **Instagram**, **Twitter / X** et **LinkedIn**. Les chiffres proviennent d'un jeu de données mocké réaliste : aucune API sociale n'est appelée, aucun identifiant n'est requis.

## Stack

- Next.js **16.5.2** (App Router, Server Components)
- TypeScript strict
- Tailwind CSS + shadcn/ui
- Recharts (courbes, barres, camemberts)
- TanStack Query

> La version demandée était Next.js 16.5.2. Elle est bien publiée sur npm et c'est celle installée ici (`latest` au moment du scaffold : 16.5.3).

## Fonctionnalités

- KPI animés : abonnés, taux d'engagement, impressions, engagements
- Filtres de période : 7 jours, 30 jours, 90 jours, plage personnalisée
- Filtres par plateforme
- Graphiques réutilisables Recharts
- Top publications
- Export CSV (séparateur `;`, BOM UTF-8)
- Thème sombre par défaut + thème clair
- Barre latérale repliable, mise en page dense et responsive

## Données mockées

Le fichier `lib/data/mock-dataset.ts` génère 180 jours d'historique déterministe (graine fixe, date de référence `2026-12-28`) :

- croissance d'abonnés avec bruit, week-ends et campagnes
- impressions et engagements différenciés par réseau
- publications avec titres réalistes

Le Server Component `app/page.tsx` calcule l'instantané initial (30 jours, toutes plateformes). Ensuite, TanStack Query recharge `/api/analytics` dès qu'un filtre change.

## Démarrage local

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

Autres scripts :

```bash
npm run build
npm run start
npm run lint
```

## Déploiement

### Vercel

1. Pousser le dépôt sur GitHub / Origin.
2. Importer le projet dans Vercel.
3. Framework preset : Next.js. Node.js 20+.
4. Commande de build : `npm run build`. Sortie : défaut Next.js.
5. Aucune variable d'environnement n'est nécessaire.

### Serveur Node.js

```bash
npm ci
npm run build
npm run start
```

Le serveur écoute par défaut le port `3000`. Pour changer de port :

```bash
npx next start -p 8080
```

### Docker

```dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
EXPOSE 3000
CMD ["npm", "run", "start"]
```

```bash
docker build -t pulse-analytics .
docker run --rm -p 3000:3000 pulse-analytics
```

### Export statique

Non recommandé : le tableau de bord utilise une route API (`/api/analytics`) pour les filtres côté client.

## Structure utile

- `lib/data/mock-dataset.ts` — jeu mocké
- `lib/analytics.ts` — agrégations et instantanés
- `components/charts/` — graphiques Recharts réutilisables
- `components/dashboard/` — coquille UI, filtres, KPI, export
