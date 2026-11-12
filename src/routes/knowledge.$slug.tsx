import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";
import { useEffect } from "react";
import { getConcept, getConcepts } from "@/data/concepts";
import { useList } from "@/lib/store";

export const Route = createFileRoute("/knowledge/$slug")({
  loader: ({ params }) => { const c = getConcept(params.slug); if (!c) throw notFound(); return c; },
  head: ({ loaderData: c }) => ({ meta: c ? [
    { title: `${c.term} (${c.en}) — Knowledge Hub | Economy AI` },
    { name: "description", content: c.definition },
    { property: "og:title", content: `${c.term} — ${c.en}` },
    { property: "og:description", content: c.definition },
    { property: "og:type", content: "article" },
  ] : [{ title: "Không tìm thấy khái niệm" }, { name: "robots", content: "noindex" }] }),
  component: ConceptPage,
});

function Sec({ n, t, children }: { n: number; t: string; children: React.ReactNode }) {
  return <section className="border-t border-border py-6"><h2 className="text-2xl"><span className="mr-3 font-sans text-sm text-highlight">{String(n).padStart(2, "0")}</span>{t}</h2><div className="mt-3 font-serif text-lg leading-relaxed">{children}</div></section>;
}

function ConceptPage() {
  const c = Route.useLoaderData();
  const bm = useList("bookmarks");
  const recent = useList("recent");
  const key = `k:${c.slug}`;
  useEffect(() => { recent.push(key); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const more = getConcepts().filter((x) => x.group === c.group && x.slug !== c.slug && !c.related.includes(x.slug)).slice(0, 3);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm text-muted-foreground"><Link to="/knowledge" className="hover:underline">Knowledge Hub</Link> / {c.group} / {c.topic}</p>
      <h1 className="mt-3 text-5xl font-bold leading-tight">{c.term}</h1>
      <p className="mt-1 text-lg font-semibold text-muted-foreground">{c.en}</p>
      <button onClick={() => bm.toggle(key)} className="mt-4 flex items-center gap-1 border border-border px-3 py-1.5 text-sm font-semibold hover:bg-muted"><Bookmark className={`h-4 w-4 ${bm.has(key) ? "fill-primary" : ""}`} />{bm.has(key) ? "Đã lưu" : "Lưu khái niệm"}</button>
      <div className="mt-8">
        <Sec n={1} t="Định nghĩa">{c.definition}</Sec>
        <Sec n={2} t="Giải thích đơn giản"><p className="border-l-4 border-highlight pl-4 italic">{c.simple}</p></Sec>
        <Sec n={3} t="Giải thích chuyên sâu">{c.technical}</Sec>
        <Sec n={4} t="Công thức">{c.formulas.map((f, i) => (
          <div key={i} className="bg-card p-5">
            <p className="num font-sans text-xl font-bold text-primary">{f.expr}</p>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-sans text-base">{f.vars.map(([k, v]) => <><dt key={k + "k"} className="font-semibold">{k}</dt><dd key={k + "v"} className="text-muted-foreground">{v}</dd></>)}</dl>
          </div>
        ))}</Sec>
        <Sec n={5} t="Ví dụ thực hành"><p className="num">{c.example}</p></Sec>
        <Sec n={6} t="Ứng dụng thực tế"><ul className="list-disc pl-6">{c.applications.map((x) => <li key={x}>{x}</li>)}</ul></Sec>
        <Sec n={7} t="Khái niệm liên quan"><div className="flex flex-wrap gap-2 font-sans">{[...c.related, ...more.map((m) => m.slug)].map((s) => { const r = getConcept(s); return r && <Link key={s} to="/knowledge/$slug" params={{ slug: s }} className="border border-border px-3 py-1.5 text-sm hover:bg-primary hover:text-primary-foreground">{r.term}</Link>; })}</div></Sec>
        <Sec n={8} t="Tài liệu tham khảo"><ul className="list-disc pl-6 text-base">{c.refs.map((x) => <li key={x}>{x}</li>)}</ul></Sec>
      </div>
      <Link to="/assistant" className="mt-6 block bg-primary p-5 text-primary-foreground hover:opacity-95">Hỏi Trợ lý AI thêm về <b>{c.term}</b> →</Link>
    </div>
  );
}
