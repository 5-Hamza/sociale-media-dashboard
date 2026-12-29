"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PLATFORM_META } from "@/lib/data/platforms";
import type { SocialPost } from "@/lib/data/types";
import {
  formatInteger,
  formatPercent,
  formatShortDate,
} from "@/lib/format";

type TopPostsTableProps = {
  posts: SocialPost[];
};

function PlatformBadge({ post }: { post: SocialPost }) {
  return (
    <Badge variant="outline" className="gap-1.5">
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: PLATFORM_META[post.platform].color }}
      />
      {PLATFORM_META[post.platform].label}
    </Badge>
  );
}

/**
 * Classement des publications les plus engageantes.
 * Table complète dès le breakpoint md, cartes empilées sur mobile.
 */
export function TopPostsTable({ posts }: TopPostsTableProps) {
  return (
    <Card id="posts" className="min-w-0">
      <CardHeader className="border-b">
        <CardTitle>Top publications</CardTitle>
        <CardDescription>
          Meilleures publications de chaque réseau, classées par taux d&apos;engagement.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        {posts.length === 0 ? (
          <p className="px-4 py-8 text-center text-muted-foreground">
            Aucune publication sur cette période.
          </p>
        ) : (
          <>
            <div className="hidden md:block">
              <Table data-testid="top-posts">
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Publication</TableHead>
                    <TableHead>Plateforme</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Impressions</TableHead>
                    <TableHead className="text-right">Engagements</TableHead>
                    <TableHead className="pr-4 text-right">Taux</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map((post) => (
                    <TableRow key={post.id}>
                      <TableCell className="max-w-[280px] pl-4 whitespace-normal">
                        <p className="font-medium">{post.title}</p>
                        <p className="text-xs text-muted-foreground">{post.excerpt}</p>
                      </TableCell>
                      <TableCell>
                        <PlatformBadge post={post} />
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatShortDate(post.publishedAt)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatInteger(post.impressions)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatInteger(post.engagements)}
                      </TableCell>
                      <TableCell className="pr-4 text-right tabular-nums">
                        {formatPercent(post.engagementRate)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="space-y-3 px-4 md:hidden" data-testid="top-posts-mobile">
              {posts.map((post) => (
                <li
                  key={post.id}
                  className="rounded-lg border border-border/80 p-3"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <p className="font-medium leading-5">{post.title}</p>
                    <PlatformBadge post={post} />
                  </div>
                  <p className="mb-2 text-xs text-muted-foreground">{post.excerpt}</p>
                  <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">Date</dt>
                      <dd className="tabular-nums">{formatShortDate(post.publishedAt)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">Taux</dt>
                      <dd className="tabular-nums">{formatPercent(post.engagementRate)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">Impressions</dt>
                      <dd className="tabular-nums">{formatInteger(post.impressions)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">Engagements</dt>
                      <dd className="tabular-nums">{formatInteger(post.engagements)}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}
