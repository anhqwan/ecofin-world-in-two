import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { NewsFront } from "@/components/news/NewsFront";
import { newsQuery } from "@/lib/news/queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EcoFin — Economics & finance news" },
      {
        name: "description",
        content:
          "The latest economics and finance headlines from Vietnamese and international publishers, with links to the original reporting.",
      },
      { property: "og:title", content: "EcoFin — Economics & finance news" },
      {
        property: "og:description",
        content: "Latest economics and finance headlines from Vietnam and the world.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(newsQuery()),
  component: Home,
});

function Home() {
  const { data } = useSuspenseQuery(newsQuery());
  return <NewsFront items={data.items} meta={data.meta} />;
}
