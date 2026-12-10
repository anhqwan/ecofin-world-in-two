import { z } from "zod";
import { bookmarkSchema, type BookmarkSnapshot } from "./bookmarks";

export const PENDING_BOOKMARK_KEY = "ecofin_pending_bookmark_v1";
export const PENDING_BOOKMARK_TTL = 60 * 60 * 1000;
const MAX_JSON_LENGTH = 32_768;
const intentSchema = z.object({
  version: z.literal(1),
  id: z.string().uuid(),
  createdAt: z.number().int().nonnegative(),
  returnPath: z.string().max(4096),
  snapshot: bookmarkSchema,
}).strict();
export type PendingBookmark = z.infer<typeof intentSchema>;

/** Only root-relative, same-origin paths; invalid destinations always go home. */
function hasUnsafeCharacters(value: string): boolean {
  return Array.from(value).some((character) => {
    const code = character.charCodeAt(0);
    return character === "\\" || code <= 0x20 || code === 0x7f;
  });
}

export function safeBookmarkReturnPath(path: string, origin: string): string {
  try {
    if (path.length > 4096) return "/";
    let decoded = path;
    for (let i = 0; i < 3; i++) {
      if (!decoded.startsWith("/") || decoded.startsWith("//") ||
          hasUnsafeCharacters(decoded)) return "/";
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }
    if (decoded.startsWith("//") || hasUnsafeCharacters(decoded) ||
        /%(?:2f|5c|25)/i.test(decoded)) return "/";
    const target = new URL(decoded, origin);
    if (target.origin !== origin || /^\/auth(?:\/|$)/i.test(target.pathname)) return "/";
    const original = new URL(path, origin);
    return `${original.pathname}${original.search}${original.hash}`;
  } catch {
    return "/";
  }
}

export function parsePendingBookmark(raw: string | null, origin: string, now = Date.now()): PendingBookmark | null {
  if (!raw || raw.length > MAX_JSON_LENGTH) return null;
  try {
    const parsed = intentSchema.safeParse(JSON.parse(raw));
    if (!parsed.success || parsed.data.createdAt > now ||
        now - parsed.data.createdAt >= PENDING_BOOKMARK_TTL) return null;
    return { ...parsed.data, returnPath: safeBookmarkReturnPath(parsed.data.returnPath, origin) };
  } catch {
    return null;
  }
}

// Browser storage is accessed only from click handlers/effects, never during SSR.
export function readPendingBookmark(): PendingBookmark | null {
  try {
    return parsePendingBookmark(window.localStorage.getItem(PENDING_BOOKMARK_KEY), window.location.origin);
  } catch {
    return null;
  }
}

export function storePendingBookmark(snapshot: BookmarkSnapshot, returnPath: string): boolean {
  try {
    const intent: PendingBookmark = {
      version: 1,
      id: window.crypto.randomUUID(),
      createdAt: Date.now(),
      returnPath: safeBookmarkReturnPath(returnPath, window.location.origin),
      snapshot: bookmarkSchema.parse(snapshot),
    };
    const raw = JSON.stringify(intent);
    if (raw.length > MAX_JSON_LENGTH) return false;
    window.localStorage.setItem(PENDING_BOOKMARK_KEY, raw);
    return window.localStorage.getItem(PENDING_BOOKMARK_KEY) === raw;
  } catch {
    return false;
  }
}

export function clearPendingBookmark(id: string): boolean {
  try {
    if (readPendingBookmark()?.id !== id) return false;
    window.localStorage.removeItem(PENDING_BOOKMARK_KEY);
    return window.localStorage.getItem(PENDING_BOOKMARK_KEY) === null;
  } catch {
    return false;
  }
}

// Share the request across Strict Mode effects and route remounts. Retain failures
// until an explicit retry; never hand an in-flight intent to a different account.
const attempts = new Map<string, { owner: string; expires: number; failed: boolean; promise: Promise<void> }>();
export function completePendingBookmark(
  intent: PendingBookmark,
  owner: string,
  save: (snapshot: BookmarkSnapshot) => Promise<unknown>,
  retry = false,
): Promise<void> {
  for (const [id, attempt] of attempts) {
    if (attempt.expires <= Date.now()) attempts.delete(id);
  }
  const previous = attempts.get(intent.id);
  if (previous && previous.owner !== owner) return Promise.reject(new Error("Reader changed"));
  if (previous && !(retry && previous.failed)) return previous.promise;
  const attempt = {
    owner,
    expires: intent.createdAt + PENDING_BOOKMARK_TTL,
    failed: false,
    promise: Promise.resolve(),
  };
  attempt.promise = Promise.resolve().then(() => save(intent.snapshot)).then(
    () => {},
    (error: unknown) => { attempt.failed = true; throw error; },
  );
  attempts.set(intent.id, attempt);
  return attempt.promise;
}