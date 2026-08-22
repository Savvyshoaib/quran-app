/**
 * Tiny session pointer used by persisted stores so they can sync without
 * importing useAuthStore (which would create a require cycle).
 */
let currentUserId: string | null = null;

export function setCurrentUserId(id: string | null) {
  currentUserId = id;
}

export function getCurrentUserId() {
  return currentUserId;
}
