import { useCallback, useEffect, useState } from "react";
// Browser-only personal lists (bookmarks, watchlist, recent). Swap for a DB later.
const EVT = "eai-store";
function read(key: string): string[] {
  try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch { return []; }
}
export function useList(key: "bookmarks" | "watchlist" | "recent") {
  const k = `eai:${key}`;
  const [items, setItems] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setItems(read(k));
    sync();
    window.addEventListener(EVT, sync);
    return () => window.removeEventListener(EVT, sync);
  }, [k]);
  const write = useCallback((next: string[]) => {
    localStorage.setItem(k, JSON.stringify(next));
    window.dispatchEvent(new Event(EVT));
  }, [k]);
  const toggle = (id: string) => { const cur = read(k); write(cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur]); };
  const push = (id: string) => write([id, ...read(k).filter((x) => x !== id)].slice(0, 8));
  return { items, has: (id: string) => items.includes(id), toggle, push };
}
