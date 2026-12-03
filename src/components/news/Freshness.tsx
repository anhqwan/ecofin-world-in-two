import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RotateCw } from "lucide-react";
import { toast } from "sonner";
import { refreshNews } from "@/lib/news.functions";
import type { NewsMeta } from "@/lib/news/types";
import { clockTime, longDay, relTime, useNow } from "@/lib/news/time";

export function Freshness({ meta }: { meta: NewsMeta }) {
  const now = useNow();
  const qc = useQueryClient();
  const refresh = useServerFn(refreshNews);
  const m = useMutation({
    mutationFn: () => refresh(),
    onSuccess: async (r) => {
      await qc.invalidateQueries({ queryKey: ["news"] });
      toast(r.refreshed ? "Feeds checked again" : "Feeds were checked less than a minute ago");
    },
    onError: () => toast("Couldn't reach the feeds. Try again shortly."),
  });
  return (
    <div className="meta mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border pb-3">
      <span className="inline-flex items-center gap-2 font-semibold text-navy">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
        {meta.checkedAt ? longDay(meta.checkedAt) : "Live feeds"}
      </span>
      <span aria-hidden className="hidden sm:inline">
        ·
      </span>
      <span>
        Feeds last checked {meta.checkedAt ? clockTime(meta.checkedAt) : "—"}
        {now && meta.checkedAt ? ` (${relTime(meta.checkedAt, now)})` : ""} · {meta.okSources}/
        {meta.totalSources} sources responding · rechecked about every 10 minutes while readers
        visit
      </span>
      <button
        type="button"
        onClick={() => m.mutate()}
        disabled={m.isPending}
        className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-cobalt/40 px-3 py-1 font-semibold text-cobalt transition-colors hover:bg-cobalt hover:text-primary-foreground disabled:opacity-50"
      >
        <RotateCw className={`h-3.5 w-3.5 ${m.isPending ? "animate-spin" : ""}`} />
        {m.isPending ? "Checking…" : "Check now"}
      </button>
    </div>
  );
}
