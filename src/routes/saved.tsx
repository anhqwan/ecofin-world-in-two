import { createFileRoute, Link } from "@tanstack/react-router";
import { Change, StoryRow } from "@/components/site/bits";
import { getArticle } from "@/data/articles";
import { getConcept } from "@/data/concepts";
import { getAsset } from "@/data/markets";
import { fmtNum } from "@/lib/format";
import { useList } from "@/lib/store";

export const Route = createFileRoute("/saved")({
  head: () => ({ meta: [
    { title: "Hồ sơ & mục đã lưu | Economy AI" },
    { name: "description", content: "Bài viết đã lưu, danh sách theo dõi và lịch sử đọc của bạn." },
    { property: "og:title", content: "Mục đã lưu | Economy AI" },
    { property: "og:description", content: "Bài viết, khái niệm và tài sản bạn theo dõi." },
  ] }),
  component: Saved,
});

function Items({ ids, empty }: { ids: string[]; empty: string }) {
  if (!ids.length) return <p className="py-4 text-sm text-muted-foreground">{empty}</p>;
  return <>{ids.map((id) => {
    if (id.startsWith("k:")) { const c = getConcept(id.slice(2)); return c && <Link key={id} to="/knowledge/$slug" params={{ slug: c.slug }} className="block border-t border-border py-3 hover:underline"><span className="kicker mr-2">Kiến thức</span><b>{c.term}</b> <span className="text-muted-foreground">{c.en}</span></Link>; }
    const a = getArticle(id); return a && <StoryRow key={id} a={a} />;
  })}</>;
}

function Saved() {
  const bm = useList("bookmarks"), wl = useList("watchlist"), rc = useList("recent");
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-5xl font-bold">Hồ sơ của bạn</h1>
      <p className="mt-2 text-muted-foreground">Khách · Dữ liệu được lưu trên trình duyệt này. Tài khoản đăng nhập sẽ có trong phiên bản sau.</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        <section><h2 className="border-b-2 border-primary pb-2 text-2xl">Đã lưu</h2><Items ids={bm.items} empty="Chưa lưu bài viết hoặc khái niệm nào." /></section>
        <section><h2 className="border-b-2 border-primary pb-2 text-2xl">Danh sách theo dõi</h2>
          {wl.items.length === 0 ? <p className="py-4 text-sm text-muted-foreground">Chưa theo dõi tài sản nào. <Link to="/markets" className="underline">Đến Thị trường</Link></p> :
            wl.items.map((id) => { const a = getAsset(id); return a && <Link key={id} to="/markets" search={{ a: id }} className="flex justify-between border-t border-border py-3 text-sm hover:bg-muted"><b>{a.name}</b><span className="text-right"><span className="num block">{fmtNum(a.price, a.decimals)}</span><span className="text-xs"><Change a={a} /></span></span></Link>; })}
          {wl.items.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Dữ liệu mẫu</p>}
        </section>
        <section><h2 className="border-b-2 border-primary pb-2 text-2xl">Đã xem gần đây</h2><Items ids={rc.items} empty="Lịch sử đọc trống." /></section>
      </div>
    </div>
  );
}
