import * as React from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "cn";

export interface InfoPanelItem {
  label: string;
  detail?: string;
  badgeText?: string;
}

export interface InfoPanelProps {
  heading: string;
  description?: string;
  items?: InfoPanelItem[];
  headerAction?: React.ReactNode;
  className?: string;
}

/**
 * Pure structured panel composed from shadcn Card and Badge.
 */
export function InfoPanel({
  heading,
  description,
  items = [],
  headerAction,
  className,
}: InfoPanelProps) {
  return (
    <Card className={cn("shadow-sm", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold">{heading}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {headerAction}
      </CardHeader>

      {items.length > 0 && (
        <CardContent className="flex flex-col divide-y divide-border">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {item.label}
                </p>
                {item.detail && (
                  <p className="truncate text-xs text-muted-foreground">
                    {item.detail}
                  </p>
                )}
              </div>
              {item.badgeText && (
                <Badge variant="secondary">{item.badgeText}</Badge>
              )}
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}
