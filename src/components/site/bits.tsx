import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { type Article, catLabel, photo } from "@/data/articles";
import { fmtChg, fmtDate, fmtNum, fmtPct } from "@/lib/format";
import { type Asset, getAsset, pctOf, SAMPLE_LABEL, TICKER_IDS } from "@/data/markets";

export function Photo({ id, alt, w = 1600, className = "" }: { id: string; alt: string; w?: number; className?: string }) {
  const [err, setErr] = useState(false);
  return (
    <figure className={className}>
      {err ? <div className="aspect-[3/2] w-full bg-muted" aria-label={alt} /> : (
        <img src={photo(id, w)} alt={alt} loading="lazy" onError={() => setErr(true)} className="aspect-[3/2] w-full object-cover" />
      )}
      <figcaption className="mt-1 text-[11px] text-muted-foreground">Ảnh minh họa: Unsplash</figcaption>
    </figure>
  );
}

export function Change({ a }: { a: Asset }) {
  const up = a.change >= 0;
  return <span className={`num ${up ? "text-positive" : "text-negative"}`}>{up ? "▲" : "▼"} {fmtChg(a.change, a.decimals)} ({fmtPct(pctOf(a))})</span>;
}

export function SampleTag() {
  return <span className="rounded-sm border border-border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{SAMPLE_LABEL}</span>;
}

export function Ticker() {
  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-2 text-sm">
        {TICKER_IDS.map((id) => { const a = getAsset(id)!; return (
          <Link key={id} to="/markets" search={{ a: id }} className="flex shrink-0 items-baseline gap-2 hover:underline">
            <span className="font-semibold">{a.name}</span>
            <span className="num">{fmtNum(a.price, a.decimals)}</span>
            <span className="text-xs"><Change a={a} /></span>
          </Link>
        ); })}
        <span className="shrink-0"><SampleTag /></span>
      </div>
    </div>
  );
}

export function Meta({ a }: { a: Article }) {
  return <p className="mt-2 text-xs text-muted-foreground"><span className="font-semibold text-primary">{catLabel(a.category)}</span> · {fmtDate(a.date)} · {a.author}</p>;
}

export function StoryRow({ a, img = true }: { a: Article; img?: boolean }) {
  return (
    <Link to="/article/$slug" params={{ slug: a.slug }} className="group grid grid-cols-[1fr_auto] gap-4 border-t border-border py-4">
      <div>
        <h3 className="text-lg leading-snug group-hover:underline">{a.title}</h3>
        <Meta a={a} />
      </div>
      {img && <img src={photo(a.image, 300)} alt={a.imageAlt} loading="lazy" className="h-20 w-28 object-cover" />}
    </Link>
  );
}
