import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { bookmarkIdentity, bookmarkSchema, ownedBookmark } from "./bookmarks";

export const listBookmarks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data, error } = await context.supabase
      .from("reader_bookmarks")
      .select(
        "canonical_url,story_id,headline,publisher,source_id,original_url,image_url,image_original_url,category,language,published_at,saved_at",
      )
      .eq("user_id", context.userId)
      .order("saved_at", { ascending: false });
    if (error) throw new Error("Unable to load bookmarks");
    return (data ?? []).map((row) => ({
      ...bookmarkSchema.parse(rowSnapshot(row)),
      canonical_url: row.canonical_url,
      saved_at: row.saved_at,
    }));
  });

// Project only snapshot keys before strict validation; storage also includes the unique key/time.
function rowSnapshot(row: Record<string, unknown>) {
  const { canonical_url: _key, saved_at: _time, ...snapshot } = row;
  return snapshot;
}

export const saveBookmark = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => bookmarkSchema.parse(input))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const record = ownedBookmark(context.userId, data);
    const { error } = await context.supabase.from("reader_bookmarks").insert(record);
    // A repeat save is idempotent and preserves the first real snapshot and saved time.
    if (error && error.code !== "23505") throw new Error("Unable to save bookmark");
    return { canonical_url: record.canonical_url };
  });

export const removeBookmark = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({ url: z.string().max(4096) })
      .strict()
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const canonical = bookmarkIdentity(data.url);
    const { error } = await context.supabase
      .from("reader_bookmarks")
      .delete()
      .eq("user_id", context.userId)
      .eq("canonical_url", canonical);
    if (error) throw new Error("Unable to remove bookmark");
    return { canonical_url: canonical };
  });