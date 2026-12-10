export const LATEST_PAGE_SIZE = 8;
export const SEARCH_PAGE_SIZE = 40;

export function nextLatestVisibleCount(current: number, total: number): number {
  if (current >= total) return LATEST_PAGE_SIZE;
  return Math.min(current + LATEST_PAGE_SIZE, total);
}

export function uniquePageItems<T extends { id: string }>(pages: readonly { items: T[] }[]): T[] {
  const seen = new Set<string>();
  return pages
    .flatMap((page) => page.items)
    .filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
}

export function nextPageOffset(
  pages: readonly { items: unknown[]; total: number }[],
): number | undefined {
  const last = pages.at(-1);
  if (!last || last.items.length === 0) return undefined;
  const loaded = pages.reduce((count, page) => count + page.items.length, 0);
  return loaded < last.total ? loaded : undefined;
}