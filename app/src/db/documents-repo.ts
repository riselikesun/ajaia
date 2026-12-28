import { randomUUID } from "node:crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import { canManageDocument, canReadOrEditDocument } from "@/lib/authz";
import type { UserDTO } from "@/lib/dal";
import { sanitizeDocumentHtml } from "@/lib/sanitize";
import type { AppDatabase } from "./index";
import { documentShares, documents, users } from "./schema";

export interface DocumentSummaryDTO {
  id: string;
  title: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  isOwner: boolean;
  shareCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface DocumentDetailDTO extends DocumentSummaryDTO {
  contentHtml: string;
  sharedWith: UserDTO[];
}

export type DocumentAccessResult<T> =
  | { status: "ok"; data: T }
  | { status: "not_found" }
  | { status: "forbidden" };

export type ShareMutationResult =
  | { status: "ok"; user: UserDTO }
  | { status: "not_found" }
  | { status: "forbidden" }
  | { status: "target_not_found" }
  | { status: "cannot_share_with_self" };

async function getShareCountsByDocument(
  database: AppDatabase,
  documentIds: string[]
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  if (documentIds.length === 0) return counts;

  const rows = await database
    .select({ documentId: documentShares.documentId })
    .from(documentShares)
    .where(inArray(documentShares.documentId, documentIds));

  for (const row of rows) {
    counts.set(row.documentId, (counts.get(row.documentId) ?? 0) + 1);
  }
  return counts;
}

async function getCollaboratorsForDocument(
  database: AppDatabase,
  documentId: string
): Promise<UserDTO[]> {
  return database
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(documentShares)
    .innerJoin(users, eq(documentShares.userId, users.id))
    .where(eq(documentShares.documentId, documentId));
}

async function buildDocumentDetail(
  database: AppDatabase,
  docId: string,
  currentUserId: string
): Promise<DocumentAccessResult<DocumentDetailDTO>> {
  const rows = await database
    .select({
      id: documents.id,
      title: documents.title,
      contentHtml: documents.contentHtml,
      ownerId: documents.ownerId,
      ownerName: users.name,
      ownerEmail: users.email,
      createdAt: documents.createdAt,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .innerJoin(users, eq(documents.ownerId, users.id))
    .where(eq(documents.id, docId))
    .limit(1);

  const doc = rows[0];
  if (!doc) return { status: "not_found" };

  const collaborators = await getCollaboratorsForDocument(database, docId);
  const isSharedWithUser = collaborators.some((u) => u.id === currentUserId);

  if (!canReadOrEditDocument(doc.ownerId, currentUserId, isSharedWithUser)) {
    return { status: "forbidden" };
  }

  return {
    status: "ok",
    data: {
      ...doc,
      isOwner: canManageDocument(doc.ownerId, currentUserId),
      shareCount: collaborators.length,
      sharedWith: collaborators,
    },
  };
}

/**
 * Lists documents split clearly between owned and shared-with-me.
 */
export async function listUserDocuments(
  database: AppDatabase,
  userId: string
): Promise<{ owned: DocumentSummaryDTO[]; shared: DocumentSummaryDTO[] }> {
  const ownedRows = await database
    .select({
      id: documents.id,
      title: documents.title,
      ownerId: documents.ownerId,
      ownerName: users.name,
      ownerEmail: users.email,
      createdAt: documents.createdAt,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .innerJoin(users, eq(documents.ownerId, users.id))
    .where(eq(documents.ownerId, userId))
    .orderBy(desc(documents.updatedAt));

  const sharedRows = await database
    .select({
      id: documents.id,
      title: documents.title,
      ownerId: documents.ownerId,
      ownerName: users.name,
      ownerEmail: users.email,
      createdAt: documents.createdAt,
      updatedAt: documents.updatedAt,
    })
    .from(documentShares)
    .innerJoin(documents, eq(documentShares.documentId, documents.id))
    .innerJoin(users, eq(documents.ownerId, users.id))
    .where(eq(documentShares.userId, userId))
    .orderBy(desc(documents.updatedAt));

  const allIds = [...ownedRows, ...sharedRows].map((row) => row.id);
  const shareCounts = await getShareCountsByDocument(database, allIds);

  const owned: DocumentSummaryDTO[] = ownedRows.map((row) => ({
    ...row,
    isOwner: true,
    shareCount: shareCounts.get(row.id) ?? 0,
  }));

  const shared: DocumentSummaryDTO[] = sharedRows.map((row) => ({
    ...row,
    isOwner: false,
    shareCount: shareCounts.get(row.id) ?? 0,
  }));

  return { owned, shared };
}

/**
 * Creates a new document owned by the current user with sanitized HTML.
 */
export async function createDocument(
  database: AppDatabase,
  ownerId: string,
  input: { title?: string; contentHtml?: string }
): Promise<DocumentDetailDTO> {
  const id = randomUUID();
  const now = Date.now();
  const title = input.title?.trim() || "Untitled Document";
  const contentHtml = sanitizeDocumentHtml(input.contentHtml ?? "<p></p>");

  await database.insert(documents).values({
    id,
    title,
    contentHtml,
    ownerId,
    createdAt: now,
    updatedAt: now,
  });

  const created = await buildDocumentDetail(database, id, ownerId);
  if (created.status !== "ok") {
    throw new Error("Created document could not be loaded.");
  }
  return created.data;
}

/**
 * Reads a document if the user is owner or shared collaborator.
 */
export async function getDocumentForUser(
  database: AppDatabase,
  docId: string,
  userId: string
): Promise<DocumentAccessResult<DocumentDetailDTO>> {
  return buildDocumentDetail(database, docId, userId);
}

/**
 * Updates title and/or sanitized contentHtml for owner or shared collaborator.
 */
export async function updateDocumentForUser(
  database: AppDatabase,
  docId: string,
  userId: string,
  patch: { title?: string; contentHtml?: string }
): Promise<DocumentAccessResult<DocumentDetailDTO>> {
  const access = await buildDocumentDetail(database, docId, userId);
  if (access.status !== "ok") return access;

  if (patch.title !== undefined && !access.data.isOwner) {
    return { status: "forbidden" };
  }

  const updates: Partial<typeof documents.$inferInsert> = {
    updatedAt: Date.now(),
  };

  if (patch.title !== undefined) {
    updates.title = patch.title.trim();
  }
  if (patch.contentHtml !== undefined) {
    updates.contentHtml = sanitizeDocumentHtml(patch.contentHtml);
  }

  await database
    .update(documents)
    .set(updates)
    .where(eq(documents.id, docId));

  return buildDocumentDetail(database, docId, userId);
}

/**
 * Deletes a document only when the caller is the document owner.
 */
export async function deleteDocumentForUser(
  database: AppDatabase,
  docId: string,
  userId: string
): Promise<"ok" | "not_found" | "forbidden"> {
  const existing = await database
    .select({ id: documents.id, ownerId: documents.ownerId })
    .from(documents)
    .where(eq(documents.id, docId))
    .limit(1);

  const doc = existing[0];
  if (!doc) return "not_found";
  if (!canManageDocument(doc.ownerId, userId)) return "forbidden";

  await database.delete(documents).where(eq(documents.id, docId));
  return "ok";
}

/**
 * Grants a user access to a document by email (owner-only, idempotent).
 */
export async function addShareByEmail(
  database: AppDatabase,
  docId: string,
  ownerId: string,
  rawTargetEmail: string
): Promise<ShareMutationResult> {
  const existingDoc = await database
    .select({ id: documents.id, ownerId: documents.ownerId })
    .from(documents)
    .where(eq(documents.id, docId))
    .limit(1);

  const doc = existingDoc[0];
  if (!doc) return { status: "not_found" };
  if (!canManageDocument(doc.ownerId, ownerId)) return { status: "forbidden" };

  const normalizedEmail = rawTargetEmail.trim().toLowerCase();
  const targetUsers = await database
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  const targetUser = targetUsers[0];
  if (!targetUser) return { status: "target_not_found" };
  if (targetUser.id === ownerId) return { status: "cannot_share_with_self" };

  await database
    .insert(documentShares)
    .values({
      id: randomUUID(),
      documentId: docId,
      userId: targetUser.id,
      createdAt: Date.now(),
    })
    .onConflictDoNothing({
      target: [documentShares.documentId, documentShares.userId],
    });

  return { status: "ok", user: targetUser };
}

/**
 * Revokes a collaborator's access from a document (owner-only).
 */
export async function removeShare(
  database: AppDatabase,
  docId: string,
  ownerId: string,
  targetUserId: string
): Promise<"ok" | "not_found" | "forbidden"> {
  const existingDoc = await database
    .select({ id: documents.id, ownerId: documents.ownerId })
    .from(documents)
    .where(eq(documents.id, docId))
    .limit(1);

  const doc = existingDoc[0];
  if (!doc) return "not_found";
  if (!canManageDocument(doc.ownerId, ownerId)) return "forbidden";

  await database
    .delete(documentShares)
    .where(
      and(
        eq(documentShares.documentId, docId),
        eq(documentShares.userId, targetUserId)
      )
    );

  return "ok";
}
