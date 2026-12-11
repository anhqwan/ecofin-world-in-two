import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const interestsSchema = z.array(z.string().trim().min(1).max(60)).max(12)
  .transform((values) => [...new Map(values.map((value) => [value.toLowerCase(), value])).values()]);

export const getReaderPreferences = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { data, error } = await context.supabase.from("reader_preferences")
      .select("interests").eq("user_id", context.userId).maybeSingle();
    if (error) throw new Error("Unable to load reader preferences");
    return { interests: (data?.interests ?? []) as string[] };
  });

export const saveReaderPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ interests: interestsSchema }).strict().parse(input))
  .handler(async ({ data, context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const { error } = await context.supabase.from("reader_preferences").upsert({
      user_id: context.userId, interests: data.interests, updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });
    if (error) throw new Error("Unable to save reader preferences");
    return { interests: data.interests };
  });
