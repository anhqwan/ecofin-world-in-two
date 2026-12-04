import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";

export const LANG_COOKIE = "ecofin_lang";
export type Lang = "vi" | "en";

export const getLangPreference = createServerFn({ method: "GET" }).handler(
  async (): Promise<Lang> => {
    const raw = getCookie(LANG_COOKIE);
    return raw === "en" ? "en" : "vi";
  },
);

export const setLangPreference = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ lang: z.enum(["vi", "en"]) }).parse(d))
  .handler(async ({ data }): Promise<{ lang: Lang }> => {
    setCookie(LANG_COOKIE, data.lang, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return { lang: data.lang };
  });
