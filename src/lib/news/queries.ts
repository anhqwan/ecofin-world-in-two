import { queryOptions } from "@tanstack/react-query";
import { getNews } from "@/lib/news.functions";

export const newsQuery = (category?: string) =>
  queryOptions({
    queryKey: ["news", "list", category ?? "all"],
    queryFn: () => getNews({ data: category ? { category } : {} }),
    staleTime: 2 * 60 * 1000,
  });
