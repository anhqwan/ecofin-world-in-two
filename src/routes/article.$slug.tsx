import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Bookmark, Share2 } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Photo, StoryRow } from "@/components/site/bits";
import { PriceChart } from "@/components/site/PriceChart";
import { catLabel, getArticle, getArticles, photo } from "@/data/articles";
import { getConcept } from "@/data/concepts";
import { getAsset } from "@/data/markets";
import { fmtDate } from "@/lib/format";
import { useList } from "@/lib/store";

export const Route = createFileRoute("/article/$slug")({
  loader: ({ params }) => { const a = getArticle(params.slug); if (!a) throw notFound(); return a; },
  head: ({ loaderData: a }) => ({ meta: a ? [
    { title: `${a.title} | Economy AI` },
    { name: "description", content: a.subtitle },
    { property: "og:title", content: a.title },
    { property: "og:description", content: a.subtitle },
    { property: "og:type", content: "article" },
    { property: "og:image", content: photo(a.image, 1200) + "&h=630" },
    { name: "twitter:image", content: photo(a.image, 1200) + "&h=630" },
  ] : [{ title: "Không tìm thấy bài viết" }, { name: "robots", content: "noindex" }] }),
  component: ArticlePage,
});

function ArticlePage() {
  const a = Route.useLoaderData();
  const bm = useList("bookmarks");
  const recent = useList("recent");
  useEffect(() => { recent.push(a.slug); }, [a.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const related = getArticles().filter((x) => x.slug !== a.slug && (x.category === a.category || x.concepts.some((c) => a.concepts.includes(c)))).slice(0, 3);
  const chartAsset = getAsset(a.category === "investing" ? "ndx" : a.category === "banking" ? "vcb" : "vnindex")!;
  const share = async () => { await navigator.clipboard.writeText(window.location.href); toast.success("Đã sao chép liên kết bài viết"); };
  return (
    <article className="mx-auto max-w-7xl px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link to="/news/$category" params={{ category: a.category }} className="kicker">{catLabel(a.category)}</Link>
        <h1 className="mt-3 text-4xl font-bold leading-[1.08] md:text-6xl">{a.title}</h1>
        <p className="mt-5 font-serif text-xl text-muted-foreground md:text-2xl">{a.subtitle}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-border py-3 text-sm">
          <span><b>{a.author}</b> · {fmtDate(a.date)} · <span className="text-muted-foreground">Nội dung mẫu</span></span>
          <span className="flex gap-2">
            <button onClick={() => { bm.toggle(a.slug); toast(bm.has(a.slug) ? "Đã bỏ lưu" : "Đã lưu bài viết"); }} className="flex items-center gap-1 border border-border px-3 py-1.5 font-semibold hover:bg-muted"><Bookmark className={`h-4 w-4 ${bm.has(a.slug) ? "fill-primary" : ""}`} />{bm.has(a.slug) ? "Đã lưu" : "Lưu"}</button>
            <button onClick={share} className="flex items-center gap-1 border border-border px-3 py-1.5 font-semibold hover:bg-muted"><Share2 className="h-4 w-4" />Chia sẻ</button>
          </span>
        </div>
      </div>
      <Photo id={a.image} alt={a.imageAlt} className="mx-auto mt-8 max-w-5xl" />
      <div className="mx-auto mt-10 grid max-w-5xl gap-10 lg:grid-cols-[1fr_260px]">
        <div className="prose-article">
          {a.body.map((p, i) => <p key={i} className={i === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:font-bold first-letter:leading-none first-letter:text-primary" : ""}>{p}</p>)}
          <figure className="my-8 border-y border-border py-4 font-sans">
            <p className="text-sm font-bold">{chartAsset.name} — 3 tháng (dữ liệu mẫu)</p>
            <PriceChart asset={chartAsset} range="3M" height={200} />
          </figure>
        </div>
        <aside className="space-y-3 text-sm">
          <h3 className="border-b-2 border-primary pb-1 text-lg">Khái niệm liên quan</h3>
          {a.concepts.map((s) => { const c = getConcept(s); return c && <Link key={s} to="/knowledge/$slug" params={{ slug: s }} className="block border-b border-border pb-2 hover:underline"><b>{c.term}</b><br /><span className="text-muted-foreground">{c.en}</span></Link>; })}
        </aside>
      </div>
      <section className="mx-auto mt-14 max-w-5xl">
        <h2 className="border-b-2 border-primary pb-2 text-2xl">Bài liên quan</h2>
        {related.map((x) => <StoryRow key={x.slug} a={x} />)}
      </section>
    </article>
  );
}
