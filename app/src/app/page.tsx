import { Suspense } from "react";
import { PageLoadingView } from "@/components/common/PageLoadingView";
import { DashboardContainer } from "@/components/dashboard/DashboardContainer";
import { getDb } from "@/db";
import { listUserDocuments } from "@/db/documents-repo";
import { ensureDbReady } from "@/db/seed";
import { requirePageUser } from "@/lib/dal";

async function AuthenticatedDashboard() {
  const user = await requirePageUser();
  await ensureDbReady();
  const { owned, shared } = await listUserDocuments(getDb(), user.id);

  return (
    <DashboardContainer
      user={user}
      initialOwned={owned}
      initialShared={shared}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageLoadingView message="Loading workspace..." />}>
      <AuthenticatedDashboard />
    </Suspense>
  );
}
