import { createFileRoute, notFound } from "@tanstack/react-router";
import { Meta, Photo, StoryRow } from "@/components/site/bits";
import { CATEGORIES, type Category, getArticles } from "@/data/articles";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/news/$category")({
  loader: ({ params }) => {
    const c = CATEGORIES.find((x) => x.id === params.category);
    if (!c) throw notFound();
    return c;
  },
  head: ({ loaderData }) => ({ meta: [
    { title: `${loaderData?.label ?? "Chuyên mục"} — Economy AI` },
    { name: "description", content: `Tin tức và phân tích chuyên mục ${loaderData?.label ?? ""} trên Economy AI.` },
    { property: "og:title", content: `${loaderData?.label ?? "Chuyên mục"} | Economy AI` },
    { property: "og:description", content: `Phân tích ${loaderData?.label ?? ""} bằng tiếng Việt.` },
  ] }),
  component: CategoryPage,
});

function CategoryPage() {
  const c = Route.useLoaderData();
  const list = getArticles().filter((a) => a.category === (c.id as Category));
  const others = getArticles().filter((a) => a.category !== c.id).slice(0, 4);
  const [lead, ...rest] = list;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="border-b-2 border-primary pb-3 text-5xl font-bold">{c.label}</h1>
      <div className="mt-2 flex flex-wrap gap-3 text-sm">
        {CATEGORIES.map((x) => <Link key={x.id} to="/news/$category" params={{ category: x.id }} className={x.id === c.id ? "font-bold text-primary" : "text-muted-foreground hover:text-foreground"}>{x.label}</Link>)}
      </div>
      {lead ? (
        <div className="grid gap-10 py-8 lg:grid-cols-12">
          <Link to="/article/$slug" params={{ slug: lead.slug }} className="group lg:col-span-7">
            <Photo id={lead.image} alt={lead.imageAlt} />
            <h2 className="mt-4 text-4xl leading-tight group-hover:underline">{lead.title}</h2>
            <p className="mt-3 font-serif text-lg text-muted-foreground">{lead.subtitle}</p><Meta a={lead} />
          </Link>
          <div className="lg:col-span-5">
            {rest.map((a) => <StoryRow key={a.slug} a={a} />)}
            <h3 className="mt-8 text-sm font-bold uppercase tracking-wider text-muted-foreground">Đọc thêm</h3>
            {others.map((a) => <StoryRow key={a.slug} a={a} img={false} />)}
          </div>
        </div>
      ) : <p className="py-10 text-muted-foreground">Chưa có bài viết.</p>}
    </div>
  );
}
