import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ChartFrameProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

/**
 * Cadre réutilisable autour d'un graphique :
 * titre, description et zone de tracé à hauteur fixe.
 */
export function ChartFrame({
  title,
  description,
  action,
  children,
  className,
  contentClassName,
}: ChartFrameProps) {
  return (
    <Card className={cn("min-w-0", className)}>
      <CardHeader className="border-b">
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {action ? <div className="col-start-2 row-span-2">{action}</div> : null}
      </CardHeader>
      <CardContent className={cn("pt-1", contentClassName)}>{children}</CardContent>
    </Card>
  );
}
