import Link from "next/link";
import { FileText, ShieldAlert } from "lucide-react";
import { CenteredPageShell } from "@/components/common/CenteredPageShell";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export interface AccessDeniedViewProps {
  heading?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

/**
 * Pure centered access-denied screen with navigation back to workspace.
 */
export function AccessDeniedView({
  heading = "Access restricted",
  description = "You do not have permission to view or edit this document.",
  actionLabel = "Back to Workspace",
  actionHref = "/",
}: AccessDeniedViewProps) {
  return (
    <CenteredPageShell
      brandTitle="Ajaia Docs"
      brandIcon={<FileText className="size-4" aria-hidden="true" />}
    >
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="justify-items-center text-center">
          <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="size-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-lg">{heading}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Link
            href={actionHref}
            className={buttonVariants({ variant: "default" })}
          >
            {actionLabel}
          </Link>
        </CardContent>
      </Card>
    </CenteredPageShell>
  );
}
