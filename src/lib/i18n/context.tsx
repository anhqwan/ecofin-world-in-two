import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { FEEDS, type CategoryId } from "@/lib/news/sources";
import { en } from "./en";
import type { Lang } from "./lang.functions";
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

  useEffect(() => {
    setLangState(initialLang);
  }, [initialLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (_next: Lang) => {};


  const t = DICTS[lang];
  const value: LangContextValue = {
    lang,
    t,
    setLang,
    catLabel: (id) => t.categories[id],
    catIntro: (id) => t.categoryIntros[id],
    storyLang: getSourceLang,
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
    };
  }
  return ctx;
}
