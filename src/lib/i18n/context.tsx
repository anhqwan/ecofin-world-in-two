import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { FEEDS, type CategoryId } from "@/lib/news/sources";
import { en } from "./en";
import { LANG_COOKIE, setLangPreference, type Lang } from "./lang.functions";
import { vi } from "./vi";

export type { Lang };

const DICTS = { vi, en } as const;
export type Messages = (typeof DICTS)[Lang];

const SOURCE_LANG = new Map<string, Lang>(FEEDS.map((f) => [f.id, f.lang]));

export function getSourceLang(sourceId: string): Lang {
  return SOURCE_LANG.get(sourceId) ?? "vi";
}

interface LangContextValue {
  lang: Lang;
  t: Messages;
  setLang: (next: Lang) => void;
  catLabel: (id: CategoryId) => string;
  catIntro: (id: CategoryId) => string;
  storyLang: (sourceId: string) => Lang;
  sourceSection: (sourceId: string) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const router = useRouter();
  const persistCookie = useServerFn(setLangPreference);

  useEffect(() => {
    setLangState(initialLang);
  }, [initialLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      try {
        localStorage.setItem(LANG_COOKIE, next);
      } catch {
        // ignore storage errors in restricted contexts
      }
      if (typeof document !== "undefined") {
        document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
        document.documentElement.lang = next;
      }
      void persistCookie({ data: { lang: next } })
        .then(() => router.invalidate())
        .catch(() => {});
    },
    [persistCookie, router],
  );

  const t = DICTS[lang];
  const value: LangContextValue = {
    lang,
    t,
    setLang,
    catLabel: (id) => t.categories[id],
    catIntro: (id) => t.categoryIntros[id],
    storyLang: getSourceLang,
    sourceSection: (id) => t.sourceSections[FEEDS.find((f) => f.id === id)?.id ?? "bbc-business"],
  };

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) {
    const t = DICTS.vi;
    return {
      lang: "vi",
      t,
      setLang: () => {},
      catLabel: (id) => t.categories[id],
      catIntro: (id) => t.categoryIntros[id],
      storyLang: getSourceLang,
    sourceSection: (id) => t.sourceSections[FEEDS.find((f) => f.id === id)?.id ?? "bbc-business"],
    };
  }
  return ctx;
}