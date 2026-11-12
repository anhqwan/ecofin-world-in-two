import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { answer, SUGGESTIONS } from "@/data/assistant";
import { getConcept } from "@/data/concepts";

export const Route = createFileRoute("/assistant")({
  head: () => ({ meta: [
    { title: "Trợ lý AI — Giải thích kinh tế & tài chính | Economy AI" },
    { name: "description", content: "Trợ lý giải thích khái niệm, công thức và tin tức kinh tế – tài chính (chế độ demo)." },
    { property: "og:title", content: "Trợ lý AI | Economy AI" },
    { property: "og:description", content: "Hỏi đáp kinh tế và tài chính bằng tiếng Việt." },
  ] }),
  component: Assistant,
});

type Msg = { role: "user" | "ai"; text: string; concepts?: string[] };

function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs, busy]);
  const ask = (text: string) => {
    if (!text.trim() || busy) return;
    setMsgs((m) => [...m, { role: "user", text }]); setQ(""); setBusy(true);
    setTimeout(() => { const r = answer(text); setMsgs((m) => [...m, { role: "ai", text: r.text, concepts: r.concepts }]); setBusy(false); }, 600);
  };
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_280px]">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-5xl font-bold">Trợ lý AI</h1>
          <span className="bg-highlight px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-primary">Chế độ demo</span>
        </div>
        <p className="mt-2 font-serif text-lg text-muted-foreground">Bản demo trả lời bằng nội dung soạn sẵn, chưa kết nối mô hình AI thật.</p>
        <div className="mt-8 min-h-[320px] space-y-6 border-t border-border pt-6">
          {msgs.length === 0 && (
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Gợi ý câu hỏi</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">{SUGGESTIONS.map((s) => <button key={s} onClick={() => ask(s)} className="border border-border p-3 text-left font-serif hover:bg-muted">{s}</button>)}</div>
            </div>
          )}
          {msgs.map((m, i) => m.role === "user" ? (
            <div key={i} className="ml-auto max-w-[80%] bg-primary px-4 py-3 text-primary-foreground">{m.text}</div>
          ) : (
            <div key={i} className="max-w-[90%]">
              <p className="kicker">Economy AI · demo</p>
              <p className="mt-1 whitespace-pre-line font-serif text-lg leading-relaxed">{m.text}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                <button onClick={() => { navigator.clipboard.writeText(m.text); toast.success("Đã sao chép câu trả lời"); }} className="flex items-center gap-1 text-muted-foreground hover:text-foreground"><Copy className="h-3.5 w-3.5" />Sao chép</button>
                {m.concepts?.map((s) => { const c = getConcept(s); return c && <Link key={s} to="/knowledge/$slug" params={{ slug: s }} className="border border-border px-2 py-0.5 hover:bg-muted">{c.term}</Link>; })}
              </div>
            </div>
          ))}
          {busy && <p className="animate-pulse text-sm text-muted-foreground">Đang soạn câu trả lời…</p>}
          <div ref={end} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="sticky bottom-4 mt-6 flex border-2 border-primary bg-card">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hỏi về khái niệm, công thức, tin tức…" className="flex-1 bg-transparent px-4 py-3 outline-none" />
          <button disabled={busy || !q.trim()} className="bg-primary px-5 text-primary-foreground disabled:opacity-50" aria-label="Gửi"><Send className="h-4 w-4" /></button>
        </form>
      </div>
      <aside className="text-sm">
        <h2 className="border-b-2 border-primary pb-2 text-xl">Trợ lý có thể</h2>
        <ul className="mt-3 space-y-2 text-muted-foreground">
          {["Giải thích khái niệm kinh tế", "Giải nghĩa thuật ngữ tài chính", "Phân tích công thức từng bước", "Tóm tắt tin kinh tế", "So sánh các khái niệm", "Liên hệ sự kiện với thị trường"].map((x) => <li key={x}>— {x}</li>)}
        </ul>
        {msgs.length > 0 && <button onClick={() => setMsgs([])} className="mt-6 text-sm font-semibold underline">Cuộc trò chuyện mới</button>}
      </aside>
    </div>
  );
}
