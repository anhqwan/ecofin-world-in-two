import type { CategoryId } from "./sources";

export interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  sourceId: string;
  category: CategoryId;
  publishedAt: string;
  description?: string;
  image?: string;
}

export interface SourceStatus {
  id: string;
  publisher: string;
  section: string;
  url: string;
  category: CategoryId;
  ok: boolean;
  itemCount: number;
  error?: string;
  lastSuccessAt?: string;
  latestPublishedAt?: string;
}

export interface NewsMeta {
  checkedAt: string | null;
  okSources: number;
  totalSources: number;
}
