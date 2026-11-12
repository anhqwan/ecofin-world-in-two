import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Meta, Photo, StoryRow, Change, SampleTag } from "@/components/site/bits";
import { CATEGORIES, type Category, getArticles } from "@/data/articles";
import { getConcepts } from "@/data/concepts";
import { getAssets, INDICATORS } from "@/data/markets";
import { fmtNum } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Economy AI — Tin kinh tế, thị trường và tri thức tài chính" },
    { name: "description", content: "Tin tức kinh tế, tài chính, đầu tư cùng dữ liệu thị trường và thư viện tri thức bằng tiếng Việt." },
    { property: "og:title", content: "Economy AI — Hiểu kinh tế, khám phá thị trường" },
    { property: "og:description", content: "Tin tức, thị trường và tri thức kinh tế – tài chính." },
  ] }),
  component: Home,
});

function Home() {
  const all = getArticles();
  const [cat, setCat] = useState<Category | "all">("all");
  const lead = all[0]!; const rest = all.slice(1);
  const secondary = rest.slice(0, 3);
  const latest = all.filter((a) => cat === "all" || a.category === cat);
  const movers = [...getAssets()].sort((a, b) => Math.abs(b.change / b.price) - Math.abs(a.change / a.price)).slice(0, 5);
  return (
    <div className="mx-auto max-w-7xl px-4">
      <section className="grid gap-8 border-b border-border py-8 lg:grid-cols-12">
        <Link to="/article/$slug" params={{ slug: lead.slug }} className="group lg:col-span-8">
          <Photo id={lead.image} alt={lead.imageAlt} />
          <p className="kicker mt-4">Tiêu điểm</p>
          <h1 className="mt-2 text-4xl font-bold leading-[1.08] group-hover:underline md:text-6xl">{lead.title}</h1>
          <p className="mt-4 max-w-2xl font-serif text-xl text-muted-foreground">{lead.subtitle}</p>
          <Meta a={lead} />
        </Link>
        <div className="lg:col-span-4 lg:border-l lg:border-border lg:pl-8">
          {secondary.map((a, i) => (
            <Link key={a.slug} to="/article/$slug" params={{ slug: a.slug }} className={`group block pb-6 ${i ? "border-t border-border pt-6" : ""}`}>
              {i === 0 && <Photo id={a.image} alt={a.imageAlt} w={800} className="mb-3" />}
              <h2 className="text-2xl leading-tight group-hover:underline">{a.title}</h2>
              <p className="mt-2 font-serif text-muted-foreground">{a.subtitle}</p>
              <Meta a={a} />
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-10 py-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-2 border-primary pb-2">
            <h2 className="text-3xl">Tin mới nhất</h2>
            <div className="flex flex-wrap gap-1 text-sm">
              {[{ id: "all", label: "Tất cả" }, ...CATEGORIES].map((c) => (
                <button key={c.id} onClick={() => setCat(c.id as Category | "all")} className={`px-2 py-1 font-semibold ${cat === c.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{c.label}</button>
              ))}
            </div>
          </div>
          {latest.length ? latest.map((a) => <StoryRow key={a.slug} a={a} />) : <p className="py-8 text-muted-foreground">Chưa có bài viết trong chuyên mục này.</p>}
        </div>
        <aside className="space-y-10 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between border-b-2 border-primary pb-2"><h2 className="text-2xl">Biến động nổi bật</h2></div>
            <div className="mt-2"><SampleTag /></div>
            <ul className="mt-2">
              {movers.map((a) => (
                <li key={a.id}><Link to="/markets" search={{ a: a.id }} className="flex justify-between border-b border-border py-2.5 text-sm hover:bg-muted">
                  <span><b>{a.name}</b> <span className="text-muted-foreground">{a.vi}</span></span>
                  <span className="text-right"><span className="num block">{fmtNum(a.price, a.decimals)}</span><span className="text-xs"><Change a={a} /></span></span>
                </Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="border-b-2 border-primary pb-2 text-2xl">Chỉ số kinh tế</h2>
            <dl className="grid grid-cols-2 gap-px bg-border">
              {INDICATORS.map((i) => <div key={i.label} className="bg-background p-3"><dt className="text-xs text-muted-foreground">{i.label}</dt><dd className="num font-display text-2xl font-bold text-primary">{i.value}</dd><dd className="text-xs text-muted-foreground">{i.note}</dd></div>)}
            </dl>
            <p className="mt-3 font-serif text-sm italic text-muted-foreground">Nhận định: Lạm phát ổn định cho phép chính sách tiền tệ duy trì trạng thái hỗ trợ, nhưng chênh lệch lãi suất với USD vẫn là yếu tố cần theo dõi.</p>
          </div>
        </aside>
      </section>

      <section className="border-t-2 border-primary py-10">
        <h2 className="text-3xl">Biên tập viên chọn</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-3">
          {all.filter((a) => a.pick).map((a) => (
            <Link key={a.slug} to="/article/$slug" params={{ slug: a.slug }} className="group">
              <Photo id={a.image} alt={a.imageAlt} w={800} />
              <h3 className="mt-3 text-xl leading-snug group-hover:underline">{a.title}</h3>
              <Meta a={a} />
            </Link>
          ))}
        </div>
        <div className="mt-10 bg-primary p-8 text-primary-foreground">
          <p className="kicker">Knowledge Hub</p>
          <h3 className="mt-2 text-3xl">Học một khái niệm mỗi ngày</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {getConcepts().slice(0, 8).map((c) => <Link key={c.slug} to="/knowledge/$slug" params={{ slug: c.slug }} className="border border-primary-foreground/30 px-3 py-1.5 text-sm hover:bg-primary-foreground hover:text-primary">{c.term}</Link>)}
          </div>
        </div>
      </section>
    </div>
  );
}
