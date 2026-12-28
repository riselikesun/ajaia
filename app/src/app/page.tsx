import { Suspense } from "react";
import { PageLoadingView } from "@/components/common/PageLoadingView";
import { HomeLandingContainer } from "@/components/home/HomeLandingContainer";
import { requirePageUser } from "@/lib/dal";

async function AuthenticatedHome() {
  const user = await requirePageUser();
  return <HomeLandingContainer user={user} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageLoadingView message="Loading workspace..." />}>
      <AuthenticatedHome />
    </Suspense>
  );
}
