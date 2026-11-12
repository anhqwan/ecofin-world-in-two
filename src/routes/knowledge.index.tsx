import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { getConcepts, GROUPS } from "@/data/concepts";

export const Route = createFileRoute("/knowledge/")({
  head: () => ({ meta: [
    { title: "Knowledge Hub — Từ điển kinh tế & tài chính | Economy AI" },
    { name: "description", content: "Thư viện khái niệm kinh tế, tài chính, đầu tư: định nghĩa, công thức, ví dụ số và ứng dụng thực tế." },
    { property: "og:title", content: "Knowledge Hub | Economy AI" },
    { property: "og:description", content: "Từ điển kinh tế và tài chính bằng tiếng Việt." },
  ] }),
  component: Hub,
});

function Hub() {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  const list = useMemo(() => getConcepts().filter((c) => (!group || c.group === group) && (`${c.term} ${c.en} ${c.definition}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => a.term.localeCompare(b.term, "vi")), [q, group]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <p className="kicker">Knowledge Hub</p>
      <h1 className="mt-2 max-w-3xl text-5xl font-bold leading-tight md:text-6xl">Thư viện tri thức kinh tế & tài chính</h1>
      <p className="mt-4 max-w-2xl font-serif text-xl text-muted-foreground">Mỗi khái niệm gồm định nghĩa, giải thích dễ hiểu, công thức, ví dụ số và ứng dụng thực tế.</p>
      <div className="mt-8 flex items-center gap-3 border-b-2 border-primary pb-2">
        <Search className="h-5 w-5 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm thuật ngữ: WACC, lạm phát, Enterprise Value…" className="flex-1 bg-transparent py-2 text-lg outline-none" />
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <button onClick={() => setGroup(null)} className={`mb-4 text-sm font-semibold ${!group ? "text-primary underline" : "text-muted-foreground"}`}>Tất cả lĩnh vực</button>
          {GROUPS.map((g) => (
            <div key={g.name} className="mb-6">
              <button onClick={() => setGroup(g.name)} className={`font-display text-xl font-bold ${group === g.name ? "text-primary underline" : ""}`}>{g.name}</button>
              <p className="mt-1 text-sm text-muted-foreground">{g.topics.join(" · ")}</p>
            </div>
          ))}
        </aside>
        <div className="lg:col-span-8">
          <h2 className="border-b border-border pb-2 text-2xl">Từ điển {group ? `— ${group}` : ""} <span className="font-sans text-sm text-muted-foreground">({list.length})</span></h2>
          {list.length === 0 && <p className="py-8 text-muted-foreground">Không có khái niệm phù hợp với “{q}”.</p>}
          <div className="grid gap-x-8 md:grid-cols-2">
            {list.map((c) => (
              <Link key={c.slug} to="/knowledge/$slug" params={{ slug: c.slug }} className="group border-b border-border py-4">
                <p className="text-xs font-semibold text-muted-foreground">{c.topic}</p>
                <h3 className="text-xl group-hover:underline">{c.term}</h3>
                <p className="text-sm text-muted-foreground">{c.en}</p>
                <p className="mt-1 line-clamp-2 font-serif text-sm">{c.definition}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
