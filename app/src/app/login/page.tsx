import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthContainer } from "@/components/auth/AuthContainer";
import { PageLoadingView } from "@/components/common/PageLoadingView";
import { getSessionUser } from "@/lib/dal";

async function LoginGate() {
  const user = await getSessionUser();
  if (user) {
    redirect("/");
  }
  return <AuthContainer />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoadingView message="Checking session..." />}>
      <LoginGate />
    </Suspense>
  );
}
