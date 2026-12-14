import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookmarkPlus, Check, LockKeyhole, Sparkles, TrendingUp } from "lucide-react";
import type { NewsItem } from "@/lib/news/types";
import { supabase } from "@/integrations/supabase/client";
import { useReader } from "@/lib/reader";

type PickTotal = { article_id: string; title: string; url: string; source: string; category: string; published_at: string | null; pick_count: number };
type PickCandidate = PickTotal & { item?: NewsItem };

export function UserPickPanel({ candidates }: { candidates: NewsItem[] }) {
  const { user } = useReader();
  const [totals, setTotals] = useState<PickTotal[]>([]);
  const [mine, setMine] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error: loadError } = await supabase.from("user_pick_totals" as any)
      .select("article_id,title,url,source,category,published_at,pick_count")
      .order("pick_count", { ascending: false }).order("published_at", { ascending: false }).limit(5);
    if (loadError) { setError("Chưa tải được User's Pick."); return; }
    setTotals((data ?? []) as PickTotal[]);
    if (user) {
      const { data: own, error: ownError } = await supabase.from("user_picks" as any).select("article_id").eq("user_id", user.id);
      if (!ownError) setMine(new Set((own ?? []).map((row: any) => row.article_id)));
    } else setMine(new Set());
  }, [user]);

  useEffect(() => { void load(); }, [load]);

  const fallback = useMemo(() => candidates.slice(0, 3), [candidates]);
  const picked: PickCandidate[] = totals.length
    ? totals.map((row) => ({ ...row, item: candidates.find((item) => item.id === row.article_id) }))
    : fallback.map((item) => ({ article_id: item.id, title: item.title, url: item.url, source: item.source, category: item.category, published_at: item.publishedAt, pick_count: 0, item }));

  async function toggle(item: NewsItem) {
    if (!user) { window.location.assign("/auth"); return; }
    setBusy(item.id); setError("");
    const result = mine.has(item.id)
      ? await supabase.from("user_picks" as any).delete().eq("user_id", user.id).eq("article_id", item.id)
      : await supabase.from("user_picks" as any).insert({
          user_id: user.id, article_id: item.id, title: item.title, url: item.url,
          source: item.source, category: item.category, published_at: item.publishedAt,
        });
    setBusy(null);
    if (result.error) { setError("Không thể cập nhật lựa chọn. Thử lại nhé."); return; }
    await load();
  }

  async function removeArchivedPick(articleId: string) {
    if (!user) return;
    setBusy(articleId); setError("");
    const { error: removeError } = await supabase.from("user_picks" as any).delete().eq("user_id", user.id).eq("article_id", articleId);
    setBusy(null);
    if (removeError) { setError("Không thể bỏ lựa chọn. Thử lại nhé."); return; }
    await load();
  }

  return (
    <section aria-labelledby="users-pick-heading" className="mt-14 border-y-2 border-ink bg-[#F2E6DA]/65 px-5 py-7 sm:px-8 sm:py-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/25 pb-4">
        <div><p className="kicker !text-[#8C2638]">THE READERS' DESK</p><h2 id="users-pick-heading" className="mt-1 font-display text-3xl font-bold italic text-ink">User's Pick</h2><p className="mt-1 font-serif text-sm text-slate">Những câu chuyện được độc giả EcoFin lựa chọn.</p></div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-[#8C2638]"><TrendingUp className="h-3.5 w-3.5"/> Reader selection</span>
      </div>
      {totals.length === 0 && <p className="mt-4 flex items-center gap-2 text-xs text-slate"><Sparkles className="h-3.5 w-3.5 text-[#8C2638]"/> Chưa có lượt chọn — tạm đề xuất các tin nổi bật mới nhất từ hệ thống biên tập.</p>}
      <div className="mt-2 grid gap-0 md:grid-cols-3 md:divide-x md:divide-border">
        {picked.map((entry, index) => {
          const item = entry.item;
          const isOwn = mine.has(entry.article_id);
          const link = item && !item.sourceId.startsWith("google-news-");
          return <article key={entry.article_id} className="py-5 md:px-5 md:first:pl-0 md:last:pr-0">
            <div className="flex items-center justify-between gap-2"><span className="font-display text-3xl font-bold italic text-[#8C2638]/65">0{index + 1}</span>{entry.pick_count > 0 ? <span className="text-[10px] font-semibold uppercase tracking-wider text-slate">{entry.pick_count} lượt chọn</span> : <span className="text-[10px] font-semibold uppercase tracking-wider text-slate">Editor's suggestion</span>}</div>
            <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-ink">{link ? <Link to="/story/$id" params={{ id: item!.id }} className="headline-link">{entry.title}</Link> : <a href={entry.url} target="_blank" rel="noopener noreferrer" className="headline-link">{entry.title}</a>}</h3>
            <p className="meta mt-2">{entry.source}{entry.published_at ? " · " + new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium" }).format(new Date(entry.published_at)) : ""}</p>
            {item && <button onClick={() => void toggle(item)} disabled={busy === item.id} aria-pressed={isOwn} className={`mt-4 inline-flex items-center gap-2 border px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${isOwn ? "border-[#8C2638] bg-[#8C2638] text-white" : "border-ink/35 text-ink hover:border-[#8C2638] hover:text-[#8C2638]"} disabled:opacity-50`}>{isOwn ? <Check className="h-3.5 w-3.5"/> : <BookmarkPlus className="h-3.5 w-3.5"/>}{isOwn ? "Đã chọn" : "Chọn bài này"}</button>}
            {!item && user && isOwn && <button onClick={() => void removeArchivedPick(entry.article_id)} disabled={busy === entry.article_id} className="mt-4 inline-flex items-center gap-2 border border-[#8C2638] px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#8C2638] disabled:opacity-50">Bỏ lựa chọn</button>}
          </article>;
        })}
      </div>
      {!user && <p className="mt-2 flex items-center gap-2 border-t border-ink/15 pt-3 text-xs text-slate"><LockKeyhole className="h-3.5 w-3.5"/> Đăng nhập để lựa chọn bài viết và góp phần tạo bảng xếp hạng độc giả.</p>}
      {error && <p role="alert" className="mt-3 text-xs text-rose-700">{error}</p>}
    </section>
  );
}
