import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AccessDeniedView } from "@/components/common/AccessDeniedView";
import { PageLoadingView } from "@/components/common/PageLoadingView";
import { DocumentEditorContainer } from "@/components/editor/DocumentEditorContainer";
import { getDb } from "@/db";
import { getDocumentForUser } from "@/db/documents-repo";
import { ensureDbReady } from "@/db/seed";
import { requirePageUser } from "@/lib/dal";

async function EditorLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageUser();
  const { id } = await params;

  await ensureDbReady();
  const result = await getDocumentForUser(getDb(), id, user.id);

  if (result.status === "not_found") {
    notFound();
  }
  if (result.status === "forbidden") {
    return <AccessDeniedView />;
  }

  return <DocumentEditorContainer initialDocument={result.data} />;
}

export default function DocumentEditorPage({
  params,
}: PageProps<"/docs/[id]">) {
  return (
    <Suspense fallback={<PageLoadingView message="Loading document..." />}>
      <EditorLoader params={params} />
    </Suspense>
  );
}
