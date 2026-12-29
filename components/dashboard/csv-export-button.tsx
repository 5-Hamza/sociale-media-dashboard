"use client";

import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadAnalyticsCsv } from "@/lib/csv";
import type { AnalyticsSnapshot } from "@/lib/data/types";

type CsvExportButtonProps = {
  snapshot: AnalyticsSnapshot;
};

/** Télécharge l'instantané courant au format CSV. */
export function CsvExportButton({ snapshot }: CsvExportButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      data-testid="csv-export"
      onClick={() => downloadAnalyticsCsv(snapshot)}
    >
      <DownloadIcon data-icon="inline-start" />
      Export CSV
    </Button>
  );
}
