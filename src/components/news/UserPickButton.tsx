import { useCallback, useEffect, useState } from "react";
import { BookmarkPlus, Check, LockKeyhole } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useReader } from "@/lib/reader";
import type { NewsItem } from "@/lib/news/types";

export function UserPickButton({ item }: { item: NewsItem }) {
  const { user, ready } = useReader();
  const [picked, setPicked] = useState(false);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [{ data: totals, error: totalError }, ownResult] = await Promise.all([
        supabase
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .from("user_pick_totals" as any)
          .select("pick_count")
          .eq("article_id", item.id),
        user
          ? supabase
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              .from("user_picks" as any)
              .select("article_id")
              .eq("user_id", user.id)
              .eq("article_id", item.id)
              .maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);

      if (totalError) {
        setError("Chưa tải được số lượt chọn. Mày vẫn có thể thử chọn bài.");
      } else {
        setCount(
          (totals ?? []).reduce(
            (sum: number, row: { pick_count?: number }) => sum + Number(row.pick_count ?? 0),
            0,
          ),
        );
      }

      if (ownResult.error) {
        setError("Chưa kiểm tra được lựa chọn của tài khoản. Tải lại trang rồi thử lại nhé.");
      } else {
        setPicked(Boolean(ownResult.data));
      }
    } catch {
      setError("Kết nối User's Pick đang gặp sự cố. Tải lại trang rồi thử lại nhé.");
    } finally {
      setLoading(false);
    }
  }, [item.id, user]);

  useEffect(() => {
    if (!ready) return;
    void refresh();
  }, [ready, refresh]);

  async function togglePick() {
    if (!user) {
      try {
        window.localStorage.setItem(
          "ecofin_auth_return_to",
          window.location.pathname + window.location.search,
        );
      } finally {
        window.location.assign("/auth");
      }
      return;
    }

    setBusy(true);
    setError("");
    try {
      const result = picked
        ? await supabase
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .from("user_picks" as any)
            .delete()
            .eq("user_id", user.id)
            .eq("article_id", item.id)
        : await supabase
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .from("user_picks" as any)
            .insert({
              user_id: user.id,
              article_id: item.id,
              title: item.title,
              url: item.url,
              source: item.source,
              category: item.category,
              published_at: item.publishedAt,
            });

      if (result.error) {
        setError("Không thể cập nhật lựa chọn. Vui lòng thử lại.");
        return;
      }

      await refresh();
    } catch {
      setError("Kết nối bị gián đoạn, lựa chọn chưa được cập nhật. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto mt-5 flex max-w-[680px] flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => void togglePick()}
        disabled={!ready || loading || busy}
        aria-pressed={picked}
        aria-busy={!ready || loading || busy}
        className={`inline-flex items-center justify-center gap-2 border px-4 py-2.5 text-[11px] font-bold uppercase tracking-[.12em] transition-colors disabled:cursor-wait disabled:opacity-60 ${picked ? "border-[#8C2638] bg-[#8C2638] text-white" : "border-ink/35 bg-transparent text-ink hover:border-[#8C2638] hover:text-[#8C2638]"}`}
      >
        {!user ? <LockKeyhole className="h-4 w-4" /> : picked ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
        {loading || !ready ? "Đang tải…" : picked ? "Đã chọn vào User's Pick · Bỏ chọn" : user ? "Chọn bài này vào User's Pick" : "Đăng nhập để chọn User's Pick"}
      </button>
      <p className="text-[11px] text-slate" aria-live="polite">
        {count.toLocaleString("vi-VN")} lượt chọn từ độc giả EcoFin
      </p>
      {error && <p role="alert" className="max-w-full text-center text-xs text-rose-700">{error}</p>}
    </div>
  );
}
