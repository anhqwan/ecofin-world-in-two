import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useState } from "react";
import { Change, SampleTag } from "@/components/site/bits";
import { PriceChart } from "@/components/site/PriceChart";
import { type Asset, getAsset, getAssets, type RangeKey, type Region } from "@/data/markets";
import { fmtNum } from "@/lib/format";
import { useList } from "@/lib/store";

export const Route = createFileRoute("/markets")({
  validateSearch: (s: Record<string, unknown>): { a?: string } => (typeof s["a"] === "string" ? { a: s["a"] as string } : {}),
  head: () => ({ meta: [
    { title: "Thị trường — Chỉ số, hàng hóa, ngoại hối | Economy AI" },
    { name: "description", content: "Theo dõi VN-Index, S&P 500, vàng, dầu, tỷ giá, trái phiếu và Bitcoin với biểu đồ lịch sử (dữ liệu mẫu)." },
    { property: "og:title", content: "Thị trường tài chính | Economy AI" },
    { property: "og:description", content: "Tổng quan thị trường Việt Nam, Mỹ và toàn cầu." },
  ] }),
  component: Markets,
});

const SECTIONS: { r: Region; t: string }[] = [{ r: "vn", t: "Việt Nam" }, { r: "us", t: "Hoa Kỳ" }, { r: "global", t: "Toàn cầu" }];

function Markets() {
  const { a } = Route.useSearch();
  const nav = useNavigate({ from: "/markets" });
  const sel = getAsset(a ?? "vnindex") ?? getAsset("vnindex")!;
  const [range, setRange] = useState<RangeKey>("1M");
  const wl = useList("watchlist");
  const pick = (x: Asset) => nav({ search: { a: x.id }, replace: true, resetScroll: false });
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-primary pb-3">
        <h1 className="text-5xl font-bold">Thị trường</h1><SampleTag />
      </div>
      <section className="grid gap-8 py-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="kicker">{sel.group}</p>
              <h2 className="text-3xl">{sel.name} <span className="font-sans text-base font-normal text-muted-foreground">{sel.vi}</span></h2>
              <p className="num mt-1 font-display text-4xl font-bold">{fmtNum(sel.price, sel.decimals)} <span className="font-sans text-base font-normal"><Change a={sel} /></span></p>
            </div>
            <button onClick={() => wl.toggle(sel.id)} className="flex items-center gap-1 border border-border px-3 py-1.5 text-sm font-semibold hover:bg-muted">
              <Star className={`h-4 w-4 ${wl.has(sel.id) ? "fill-highlight text-highlight" : ""}`} />{wl.has(sel.id) ? "Đang theo dõi" : "Theo dõi"}
            </button>
          </div>
          <div className="mt-6"><PriceChart asset={sel} range={range} onRange={setRange} height={340} /></div>
          <p className="mt-2 text-xs text-muted-foreground">Biểu đồ được tạo từ chuỗi dữ liệu mẫu để minh họa giao diện; sẽ thay bằng API dữ liệu thị trường thật.</p>
        </div>
        <aside className="lg:col-span-4">
          <h3 className="border-b border-border pb-2 text-xl">Danh sách theo dõi</h3>
          {wl.items.length === 0 ? <p className="py-4 text-sm text-muted-foreground">Chưa có tài sản nào. Bấm ★ để thêm.</p> :
            wl.items.map((id) => { const x = getAsset(id); return x && (
              <button key={id} onClick={() => pick(x)} className="flex w-full justify-between border-b border-border py-2 text-left text-sm hover:bg-muted"><b>{x.name}</b><span className="text-xs"><Change a={x} /></span></button>
            ); })}
        </aside>
      </section>
      {SECTIONS.map((s) => (
        <section key={s.r} className="py-6">
          <h2 className="border-b-2 border-primary pb-2 text-2xl">{s.t}</h2>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wider text-muted-foreground"><th className="py-2">Tài sản</th><th className="hidden md:table-cell">Nhóm</th><th className="text-right">Giá</th><th className="text-right">Thay đổi</th><th className="w-10" /></tr></thead>
            <tbody>
              {getAssets().filter((x) => x.region === s.r).map((x) => (
                <tr key={x.id} onClick={() => pick(x)} className={`cursor-pointer border-t border-border hover:bg-muted ${x.id === sel.id ? "bg-accent" : ""}`}>
                  <td className="py-2.5"><b>{x.name}</b> <span className="text-muted-foreground">{x.vi}</span></td>
                  <td className="hidden text-muted-foreground md:table-cell">{x.group}</td>
                  <td className="num text-right">{fmtNum(x.price, x.decimals)}{x.unit && <span className="text-xs text-muted-foreground"> {x.unit}</span>}</td>
                  <td className="text-right"><Change a={x} /></td>
                  <td className="text-right"><button aria-label="Theo dõi" onClick={(e) => { e.stopPropagation(); wl.toggle(x.id); }}><Star className={`h-4 w-4 ${wl.has(x.id) ? "fill-highlight text-highlight" : "text-muted-foreground"}`} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
