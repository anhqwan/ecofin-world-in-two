import { Link, useNavigate } from "@tanstack/react-router";
import { Bookmark, Menu, Search, Star, User, X } from "lucide-react";
import { useMemo, useState } from "react";
import { getArticles } from "@/data/articles";
import { getConcepts } from "@/data/concepts";
import { getAssets } from "@/data/markets";

const NAV = [
  { label: "Trang chủ", to: "/" as const },
  { label: "Thị trường", to: "/markets" as const },
  { label: "Kinh tế", cat: "economics" },
  { label: "Tài chính", cat: "banking" },
  { label: "Doanh nghiệp", cat: "business" },
  { label: "Đầu tư", cat: "investing" },
  { label: "Knowledge Hub", to: "/knowledge" as const },
  { label: "Trợ lý AI", to: "/assistant" as const },
];

function SearchBox({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const res = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const m = (t: string) => t.toLowerCase().includes(s);
    return [
      ...getConcepts().filter((c) => m(c.term) || m(c.en)).map((c) => ({ k: "Kiến thức", t: `${c.term} — ${c.en}`, go: () => nav({ to: "/knowledge/$slug", params: { slug: c.slug } }) })),
      ...getArticles().filter((a) => m(a.title)).map((a) => ({ k: "Bài viết", t: a.title, go: () => nav({ to: "/article/$slug", params: { slug: a.slug } }) })),
      ...getAssets().filter((a) => m(a.name) || m(a.vi)).map((a) => ({ k: "Thị trường", t: `${a.name} · ${a.vi}`, go: () => nav({ to: "/markets", search: { a: a.id } }) })),
    ].slice(0, 10);
  }, [q, nav]);
  return (
    <div className="fixed inset-0 z-50 bg-foreground/40 p-4 pt-24" onClick={onClose}>
      <div className="mx-auto max-w-2xl bg-card shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") onClose(); if (e.key === "Enter" && res[0]) { res[0].go(); onClose(); } }} placeholder="Tìm thuật ngữ, bài viết, mã tài sản… (vd: EBITDA, VN-Index)" className="h-14 flex-1 bg-transparent text-lg outline-none" />
          <button onClick={onClose} aria-label="Đóng"><X className="h-5 w-5" /></button>
        </div>
        <ul>
          {q && res.length === 0 && <li className="px-4 py-6 text-sm text-muted-foreground">Không tìm thấy kết quả cho “{q}”.</li>}
          {!q && <li className="px-4 py-4 text-sm text-muted-foreground">Gợi ý: WACC, Lạm phát, Bitcoin, Fed</li>}
          {res.map((r, i) => (
            <li key={i}><button onClick={() => { r.go(); onClose(); }} className="flex w-full gap-3 px-4 py-3 text-left hover:bg-muted"><span className="kicker w-24 shrink-0">{r.k}</span><span>{r.t}</span></button></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Header() {
  const [search, setSearch] = useState(false);
  const [open, setOpen] = useState(false);
  const linkCls = "whitespace-nowrap py-3 text-sm font-semibold text-primary-foreground/80 hover:text-primary-foreground";
  const items = NAV.map((n) => n.to
    ? <Link key={n.label} to={n.to} className={linkCls} activeOptions={{ exact: n.to === "/" }} activeProps={{ className: "!text-primary-foreground underline underline-offset-8 decoration-highlight decoration-2" }} onClick={() => setOpen(false)}>{n.label}</Link>
    : <Link key={n.label} to="/news/$category" params={{ category: n.cat! }} className={linkCls} activeProps={{ className: "!text-primary-foreground underline underline-offset-8 decoration-highlight decoration-2" }} onClick={() => setOpen(false)}>{n.label}</Link>);
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl items-end justify-between px-4 pb-3 pt-5">
        <Link to="/" className="leading-none">
          <span className="font-display text-4xl font-black tracking-tight md:text-5xl">Economy<span className="text-highlight">.</span>AI</span>
          <span className="mt-1 block text-[11px] uppercase tracking-[0.25em] text-primary-foreground/70">Kinh tế · Thị trường · Tri thức</span>
        </Link>
        <div className="flex items-center gap-1">
          <button onClick={() => setSearch(true)} className="p-2 hover:bg-primary-foreground/10" aria-label="Tìm kiếm"><Search className="h-5 w-5" /></button>
          <Link to="/saved" className="p-2 hover:bg-primary-foreground/10" aria-label="Danh sách theo dõi"><Star className="h-5 w-5" /></Link>
          <Link to="/saved" className="hidden p-2 hover:bg-primary-foreground/10 sm:block" aria-label="Đã lưu"><Bookmark className="h-5 w-5" /></Link>
          <Link to="/saved" className="p-2 hover:bg-primary-foreground/10" aria-label="Hồ sơ"><User className="h-5 w-5" /></Link>
          <button onClick={() => setOpen(!open)} className="p-2 md:hidden" aria-label="Menu"><Menu className="h-5 w-5" /></button>
        </div>
      </div>
      <nav className="border-t border-primary-foreground/15">
        <div className="mx-auto hidden max-w-7xl gap-6 overflow-x-auto px-4 md:flex">{items}</div>
        {open && <div className="flex flex-col px-4 md:hidden">{items}</div>}
      </nav>
      {search && <SearchBox onClose={() => setSearch(false)} />}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t-4 border-primary bg-card">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-muted-foreground md:grid-cols-3">
        <div><p className="font-display text-2xl font-black text-primary">Economy.AI</p><p className="mt-2">Hiểu kinh tế. Khám phá thị trường. Kết nối tri thức.</p></div>
        <p>Bản thử nghiệm (prototype). Toàn bộ số liệu thị trường là dữ liệu mẫu, không phải thời gian thực. Các bài viết là nội dung mẫu biên soạn cho mục đích minh họa.</p>
        <p>Không phải khuyến nghị đầu tư. Ảnh minh họa từ Unsplash.</p>
      </div>
    </footer>
  );
}
