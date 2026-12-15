import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Settings2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useReader } from "@/lib/reader";
import { useLang } from "@/lib/i18n/context";
import { getLangPreference } from "@/lib/i18n/lang.functions";
import { getReaderPreferences, saveReaderPreferences } from "@/lib/reader-preferences.functions";
import { getNews } from "@/lib/news.functions";
import type { NewsItem } from "@/lib/news/types";

const TOPICS = ["AI", "Nvidia", "Công nghệ", "Kinh tế Việt Nam", "Chứng khoán Việt Nam", "Chứng khoán Mỹ", "Ngân hàng", "Lãi suất", "Fed", "Tỷ giá", "M&A", "Đầu tư", "Bất động sản", "Năng lượng", "Thương mại quốc tế", "Startup"];

export const Route = createFileRoute("/for-you")({
  loader: async () => ({ lang: await getLangPreference() }),
  head: () => ({ meta: [{ title: "Dành riêng cho bạn — EcoFin" }, { name: "description", content: "Tin tức kinh tế và tài chính theo chủ đề bạn quan tâm." }, { name: "robots", content: "noindex" }] }),
  component: ForYouPage,
});

function ForYouPage() {
  const { t } = useLang();
  const { user, ready } = useReader();
  const client = useQueryClient();
  const loadPrefs = useServerFn(getReaderPreferences);
  const savePrefs = useServerFn(saveReaderPreferences);
  const loadNews = useServerFn(getNews);
  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState("");

  const prefs = useQuery({
    queryKey: ["reader-preferences", user?.id],
    queryFn: () => loadPrefs(),
    enabled: ready && Boolean(user),
    retry: false,
  });
  useEffect(() => { if (prefs.data) setSelected(prefs.data.interests); }, [prefs.data]);

  const save = useMutation({
    mutationFn: (interests: string[]) => savePrefs({ data: { interests } }),
    onSuccess: (result) => {
      setSelected(result.interests);
      client.setQueryData(["reader-preferences", user?.id], result);
      void client.invalidateQueries({ queryKey: ["for-you-news", user?.id] });
    },
  });

  const news = useQuery({
    queryKey: ["for-you-news", user?.id, prefs.data?.interests],
    enabled: ready && Boolean(user) && Boolean(prefs.data?.interests.length),
    queryFn: async () => {
      const results = await Promise.all((prefs.data?.interests ?? []).slice(0, 8).map((q) => loadNews({ data: { q, limit: 10 } })));
      const unique = new Map<string, NewsItem>();
      for (const result of results) for (const item of result.items) {
        const key = item.url || item.id;
        if (!unique.has(key)) unique.set(key, item);
      }
      return [...unique.values()].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()).slice(0, 40);
    },
    staleTime: 180_000,
    retry: false,
  });

  const toggle = (topic: string) => setSelected((current) =>
    current.includes(topic) ? current.filter((x) => x !== topic) : current.length < 12 ? [...current, topic] : current
  );
  const addCustom = (event: FormEvent) => {
    event.preventDefault();
    const topic = custom.trim().replace(/\s+/g, " ");
    if (topic && topic.length <= 60 && selected.length < 12 && !selected.some((x) => x.toLowerCase() === topic.toLowerCase())) setSelected((current) => [...current, topic]);
    setCustom("");
  };

  return (
    <main className="mx-auto max-w-[1080px] px-4 py-4 sm:px-8 sm:py-6">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-ink/70 pb-2.5">
        <p className="kicker flex items-center gap-1.5 text-[0.58rem]"><Sparkles className="h-3 w-3" /> ECOFIN PERSONAL</p>
        <h1 className="font-display text-base font-semibold tracking-tight text-ink sm:text-lg">Dành riêng cho bạn</h1>
        <p className="max-w-2xl font-serif text-xs leading-relaxed text-slate sm:text-sm">Bảng tin được tuyển chọn theo lĩnh vực, doanh nghiệp và xu hướng bạn muốn theo dõi.</p>
      </header>
      {!ready ? <p className="py-12 font-serif text-slate">{t.reader.loading}</p> : !user ? (
        <section className="mt-4 border border-border bg-ice/50 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-ink">Đăng nhập để cá nhân hoá bảng tin</h2>
          <p className="mt-2 max-w-xl font-serif leading-relaxed text-slate">Sở thích được lưu trong tài khoản EcoFin và đồng bộ trên các thiết bị.</p>
          <Button asChild className="mt-5 rounded-none"><Link to="/auth">Đăng nhập / Tạo tài khoản <ArrowUpRight className="ml-2 h-4 w-4" /></Link></Button>
        </section>
      ) : (
        <>
          <section className="mt-4 border border-border p-5 sm:p-7">
            <p className="kicker flex items-center gap-2"><Settings2 className="h-3.5 w-3.5" /> THIẾT LẬP SỞ THÍCH</p>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-display text-2xl font-semibold text-ink">Bạn muốn theo dõi điều gì?</h2><span className="meta">{selected.length}/12 chủ đề</span></div>
            <p className="meta mt-1">Chọn tối đa 12 chủ đề. Có thể thêm chủ đề riêng và chỉnh sửa bất cứ lúc nào.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {TOPICS.map((topic) => {
                const active = selected.includes(topic);
                return <button key={topic} type="button" aria-pressed={active} onClick={() => toggle(topic)} className={`inline-flex items-center gap-1.5 border px-3 py-2 text-sm transition-colors ${active ? "border-navy bg-navy text-white" : "border-border bg-background text-ink hover:border-navy"}`}>{active && <Check className="h-3.5 w-3.5" />}{topic}</button>;
              })}
              {selected.filter((topic) => !TOPICS.includes(topic)).map((topic) => <button key={topic} type="button" onClick={() => toggle(topic)} className="border border-navy bg-navy px-3 py-2 text-sm text-white">{topic} ×</button>)}
            </div>
            <form onSubmit={addCustom} className="mt-5 flex max-w-xl gap-2"><Input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Thêm chủ đề: Bitcoin, Apple, logistics..." maxLength={60} className="h-11 rounded-none" /><Button type="submit" variant="outline" className="h-11 rounded-none">Thêm</Button></form>
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5"><Button disabled={save.isPending} onClick={() => save.mutate(selected)} className="rounded-none">{save.isPending ? "Đang lưu..." : "Lưu sở thích"}</Button>{save.isSuccess && <span className="meta text-emerald-700" role="status">Đã lưu vào tài khoản</span>}{(save.isError || prefs.isError) && <span className="meta text-destructive" role="alert">Không thể lưu hoặc tải sở thích. Hãy thử lại.</span>}</div>
          </section>
          <section className="mt-5">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3"><div><p className="kicker">YOUR NEWS DESK</p><h2 className="mt-1 font-display text-2xl font-bold text-ink">Bản tin của bạn</h2></div>{prefs.data?.interests.length ? <span className="meta">{prefs.data.interests.length} chủ đề đang theo dõi</span> : null}</div>
            {!prefs.data?.interests.length ? <p className="py-10 font-serif text-slate">Chọn và lưu ít nhất một chủ đề để EcoFin xây dựng bảng tin cho bạn.</p> : news.isPending ? <p className="py-10 font-serif text-slate">Đang tìm tin theo sở thích của bạn…</p> : news.isError ? <p className="py-10 font-serif text-destructive">Chưa thể tải bảng tin cá nhân. Vui lòng thử lại.</p> : !news.data?.length ? <p className="py-10 font-serif text-slate">Chưa tìm thấy tin phù hợp. Thử thêm hoặc đổi chủ đề.</p> : <div className="divide-y divide-border">{news.data.map((item) => <article key={item.id} className="grid gap-2 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start"><div><a href={item.url} target="_blank" rel="noreferrer" className="font-display text-xl font-semibold leading-snug text-ink hover:text-cobalt">{item.title} <ArrowUpRight className="inline h-4 w-4" /></a>{item.description && <p className="mt-2 line-clamp-2 font-serif text-[0.96rem] leading-relaxed text-slate">{item.description}</p>}</div><p className="meta whitespace-nowrap">{item.source} · {new Date(item.publishedAt).toLocaleDateString("vi-VN")}</p></article>)}</div>}
            <p className="meta mt-4 border-t border-border pt-3">Bảng tin hiện dựa trên chủ đề bạn chọn và kết quả tìm kiếm tin mới. EcoFin chưa tự học từ lịch sử đọc hoặc hành vi nhấp chuột.</p>
          </section>
        </>
      )}
    </main>
  );
}
