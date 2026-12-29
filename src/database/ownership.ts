export const GUEST_OWNER_ID = "guest";

let activeOwnerId = GUEST_OWNER_ID;

/** Returns the owner whose business data may be read or written right now. */
export function getActiveOwnerId(): string {
  return activeOwnerId;
}

export function setActiveOwnerId(ownerId: string): void {
  const trimmed = ownerId.trim();
  if (!trimmed) throw new Error("Owner id cannot be empty");
  activeOwnerId = trimmed;
}

export function resetActiveOwnerId(): void {
  activeOwnerId = GUEST_OWNER_ID;
}
