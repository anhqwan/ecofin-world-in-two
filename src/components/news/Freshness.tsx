import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RotateCw } from "lucide-react";
import { toast } from "sonner";
import { refreshNews } from "@/lib/news.functions";
import type { NewsMeta } from "@/lib/news/types";
import { useNow } from "@/lib/news/time";
import { useLang } from "@/lib/i18n/context";
import { formatClockTime, formatLongDay, formatRelTime } from "@/lib/i18n/format";

export function Freshness({ meta }: { meta: NewsMeta }) {
  const now = useNow();
  const { lang, t } = useLang();
  const qc = useQueryClient();
  const refresh = useServerFn(refreshNews);
  const m = useMutation({
    mutationFn: () => refresh(),
    onSuccess: async (r) => {
      await qc.invalidateQueries({ queryKey: ["news"] });
      toast(r.refreshed ? t.freshness.toastRefreshed : t.freshness.toastCooldown);
    },
    onError: () => toast(t.freshness.toastError),
  });
  return (
    <div className="meta mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border pb-2.5 sm:mt-4 sm:flex sm:flex-wrap sm:gap-x-3 sm:gap-y-1 sm:pb-3">
      <div className="flex min-w-0 items-center gap-2 sm:contents">
        <span className="inline-flex shrink-0 items-center gap-2 font-semibold text-navy">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
          <span className="hidden sm:inline">
            {meta.checkedAt ? formatLongDay(meta.checkedAt, lang) : t.freshness.liveFeeds}
          </span>
          <span className="sm:hidden">
            {meta.checkedAt ? formatClockTime(meta.checkedAt, lang) : t.freshness.liveFeeds}
          </span>
        </span>
        <span aria-hidden className="hidden sm:inline">
          ·
        </span>
        <span className="truncate sm:hidden">
          {t.freshness.sourcesOk(meta.okSources, meta.totalSources)}
        </span>
        <span className="hidden sm:inline">
          {t.freshness.checkedAt} {meta.checkedAt ? formatClockTime(meta.checkedAt, lang) : "—"}
          {now && meta.checkedAt ? ` (${formatRelTime(meta.checkedAt, now, lang)})` : ""} ·{" "}
          {t.freshness.sourcesOk(meta.okSources, meta.totalSources)} · {t.freshness.recheckedNote}
        </span>
      </div>
      <button
        type="button"
        onClick={() => m.mutate()}
        disabled={m.isPending}
        className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-cobalt/40 px-2.5 py-1 font-semibold text-cobalt transition-colors hover:bg-cobalt hover:text-primary-foreground disabled:opacity-50 sm:ml-auto sm:px-3"
      >
        <RotateCw className={`h-3.5 w-3.5 ${m.isPending ? "animate-spin" : ""}`} />
        <span className="hidden sm:inline">
          {m.isPending ? t.freshness.checking : t.freshness.checkNow}
        </span>
        <span className="sm:hidden">{m.isPending ? "…" : t.freshness.checkNow}</span>
      </button>
    </div>
  );
}
