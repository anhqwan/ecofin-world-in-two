import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, LockKeyhole, ThumbsUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useReader } from "@/lib/reader";
import type { NewsItem } from "@/lib/news/types";

export function UserPickButton({ item }: { item: NewsItem }) {
  const { user, ready } = useReader();
  const [count, setCount] = useState(0);
  const [selected, setSelected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [{ data: total, error: totalError }, own] = await Promise.all([
        supabase.from("user_pick_totals").select("pick_count").eq("article_id", item.id).maybeSingle(),
        user
          ? supabase.from("user_picks").select("article_id").eq("user_id", user.id).eq("article_id", item.id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);
      if (totalError) throw totalError;
      if (own.error) throw own.error;
      setCount(total?.pick_count ?? 0);
      setSelected(Boolean(own.data));
    } catch {
      setError("Chưa tải được trạng thái bình chọn. Hãy thử tải lại.");
    } finally {
      setLoading(false);
    }
  }, [item.id, user]);

  useEffect(() => {
    if (ready) void refresh();
  }, [ready, refresh]);

  async function togglePick() {
    if (!user || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = selected
        ? await supabase.from("user_picks").delete().eq("user_id", user.id).eq("article_id", item.id)
        : await supabase.from("user_picks").insert({
            user_id: user.id,
            article_id: item.id,
            title: item.title,
            url: item.url,
            source: item.source,
            category: item.category,
            published_at: item.publishedAt,
          });
      if (result.error) throw result.error;
      await refresh();
    } catch {
      setError("Không thể cập nhật bình chọn. Hãy thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Bình chọn User's Pick" className="my-8 border-y border-ink/20 bg-[#F2E6DA]/55 px-4 py-5 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="kicker !text-[#8C2638]">THE READERS' DESK</p>
          <p className="mt-1 font-display text-xl font-semibold italic text-ink">Đưa bài viết này vào User's Pick</p>
          <p className="meta mt-1">Bình chọn để bài viết có cơ hội xuất hiện trong lựa chọn của độc giả EcoFin.</p>
          <p className="meta mt-2" aria-live="polite">{count.toLocaleString("vi-VN")} lượt chọn từ độc giả EcoFin</p>
        </div>
        {user ? (
          <button
            type="button"
            onClick={() => void togglePick()}
            disabled={!ready || loading || busy}
            aria-pressed={selected}
            className={`inline-flex shrink-0 items-center gap-2 border px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${selected ? "border-[#8C2638] bg-[#8C2638] text-white" : "border-ink/40 text-ink hover:border-[#8C2638] hover:text-[#8C2638]"}`}
          >
            {selected ? <Check className="h-4 w-4" /> : <ThumbsUp className="h-4 w-4" />}
            {busy ? "Đang cập nhật…" : selected ? "Đã bình chọn · Bỏ chọn" : "Bình chọn bài này"}
          </button>
        ) : (
          <Link to="/auth" className="inline-flex shrink-0 items-center gap-2 border border-ink/40 px-4 py-3 text-xs font-bold uppercase tracking-wider text-ink transition-colors hover:border-[#8C2638] hover:text-[#8C2638]">
            <LockKeyhole className="h-4 w-4" /> Đăng nhập để bình chọn
          </Link>
        )}
      </div>
      {error && <p role="alert" className="mt-3 text-xs text-rose-700">{error}</p>}
    </section>
  );
}
