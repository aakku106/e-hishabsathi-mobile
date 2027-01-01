/** Normalizes a product name for case/whitespace-insensitive comparison. */
export function normalizeProductName(name: string): string {
  return name.trim().toLowerCase();
}

/** Returns the normalized names that appear more than once. */
export function buildDuplicateNameSet(names: Iterable<string>): Set<string> {
  const counts = new Map<string, number>();
  for (const name of names) {
    const key = normalizeProductName(name);
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return new Set(
    [...counts.entries()]
      .filter(([, count]) => count > 1)
      .map(([key]) => key),
  );
}

/** Category shown only when a duplicate name needs disambiguating. */
export function categoryDisplayLabel(category: string | null | undefined): string {
  const trimmed = category?.trim();
  return trimmed ? trimmed : "No category";
}
