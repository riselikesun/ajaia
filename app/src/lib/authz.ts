/**
 * Pure resource authorization predicates for documents and sharing.
 */
export function canReadOrEditDocument(
  ownerId: string,
  currentUserId: string,
  isSharedWithUser: boolean
): boolean {
  return ownerId === currentUserId || isSharedWithUser;
}

export function canManageDocument(
  ownerId: string,
  currentUserId: string
): boolean {
  return ownerId === currentUserId;
}

