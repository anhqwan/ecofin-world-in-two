import type { FeedSource } from "./sources";
import type { NewsItem } from "./types";

const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  laquo: "«",
  raquo: "»",
  reg: "®",
  copy: "©",
  trade: "™",
  euro: "€",
  pound: "£",
  yen: "¥",
  bull: "•",
  middot: "·",
  Agrave: "À",
  Aacute: "Á",
  Acirc: "Â",
  Atilde: "Ã",
  Auml: "Ä",
  Egrave: "È",
  Eacute: "É",
  Ecirc: "Ê",
  Euml: "Ë",
  Igrave: "Ì",
  Iacute: "Í",
  Icirc: "Î",
  Iuml: "Ï",
  Ograve: "Ò",
  Oacute: "Ó",
  Ocirc: "Ô",
  Otilde: "Õ",
  Ouml: "Ö",
  Ugrave: "Ù",
  Uacute: "Ú",
  Ucirc: "Û",
  Uuml: "Ü",
  Yacute: "Ý",
  agrave: "à",
  aacute: "á",
  acirc: "â",
  atilde: "ã",
  auml: "ä",
  egrave: "è",
  eacute: "é",
  ecirc: "ê",
  euml: "ë",
  igrave: "ì",
  iacute: "í",
  icirc: "î",
  iuml: "ï",
  ograve: "ò",
  oacute: "ó",
  ocirc: "ô",
  otilde: "õ",
  ouml: "ö",
  ugrave: "ù",
  uacute: "ú",
  ucirc: "û",
  uuml: "ü",
  yacute: "ý",
};

export function decodeEntities(s: string): string {
  let out = s;
  for (let i = 0; i < 2 && out.includes("&"); i++) {
    out = out.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === "#") {
        const code =
          e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : m;
      }
      return NAMED[e] ?? NAMED[e.toLowerCase()] ?? m;
    });
  }
  return out;
}

export const stripHtml = (s: string) =>
  decodeEntities(s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

export const cleanTitle = (s: string) => stripHtml(s);

const TRACKING = /^(utm_|fbclid$|gclid$|cmpid$|at_|ns_|ref$|source$)/i;

export function canonicalUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) if (TRACKING.test(k)) u.searchParams.delete(k);
    u.hostname = u.hostname.toLowerCase();
    return u.toString();
  } catch {
    return null;
  }
}

export const normalizeTitle = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function hashId(s: string): string {
  let h1 = 0x811c9dc5,
    h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822507);
  }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
}

/** Returns ISO time, or null when the feed gives no usable date (never invented). */
const HAS_ZONE = /(GMT|UTC|Z\b|[+-]\d{2}:?\d{2}\b|\b[ECMP][SD]T\b)/i;

/**
 * Returns ISO time, or null when the feed gives no usable date (never invented).
 * Some feeds omit the timezone; those are read in the publisher's local offset.
 */
export function parseDate(raw: string | undefined, localOffsetMin = 0): string | null {
  if (!raw) return null;
  const v = raw.trim();
  const zoned = HAS_ZONE.test(v);
  const isoZoneless = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(v);
  const t = zoned
    ? Date.parse(v)
    : Date.parse(isoZoneless ? `${v.replace(" ", "T")}Z` : `${v} UTC`) - localOffsetMin * 60000;
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

/** Stories dated well into the future have a broken timestamp; leave them out. */
export const isPlausible = (iso: string, now = Date.now()) => Date.parse(iso) <= now + 30 * 60000;

type XmlNode = unknown;

export function text(v: XmlNode): string {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return text(v[0]);
  if (typeof v === "object") {
    const o = v as Record<string, unknown>;
    if ("#text" in o) return text(o["#text"]);
  }
  return "";
}

const attr = (v: XmlNode, name: string): string => {
  const list = Array.isArray(v) ? v : [v];
  for (const n of list) {
    if (n && typeof n === "object") {
      const val = (n as Record<string, unknown>)[`@_${name}`];
      if (typeof val === "string" && val) return val;
    }
  }
  return "";
};

const httpsImage = (u: string) => {
  const c = canonicalUrl(decodeEntities(u));
  return c && c.startsWith("https://") ? c : undefined;
};

function atomLink(v: XmlNode): string {
  const list = Array.isArray(v) ? v : [v];
  for (const n of list) {
    if (typeof n === "string") return n;
    if (n && typeof n === "object") {
      const o = n as Record<string, unknown>;
      const rel = o["@_rel"];
      if ((rel === undefined || rel === "alternate") && typeof o["@_href"] === "string")
        return o["@_href"] as string;
    }
  }
  return attr(v, "href");
}

const MAX_DESC = 420;

/** Turn one parsed feed document into normalized items. */
export function itemsFromFeed(
  doc: Record<string, unknown>,
  feed: FeedSource,
  limit = 30,
): NewsItem[] {
  const rss = (doc["rss"] as Record<string, unknown> | undefined)?.["channel"] as
    Record<string, unknown> | undefined;
  const rdf = doc["rdf:RDF"] as Record<string, unknown> | undefined;
  const atom = doc["feed"] as Record<string, unknown> | undefined;
  const rawItems = rss?.["item"] ?? rdf?.["item"] ?? atom?.["entry"];
  const list: Record<string, unknown>[] = Array.isArray(rawItems)
    ? rawItems
    : rawItems
      ? [rawItems as Record<string, unknown>]
      : [];
  const out: NewsItem[] = [];
  for (const it of list) {
    if (out.length >= limit) break;
    const title = cleanTitle(text(it["title"]));
    const link = atom ? atomLink(it["link"]) : text(it["link"]) || text(it["guid"]);
    const url = canonicalUrl(decodeEntities(link));
    const publishedAt = parseDate(
      text(it["pubDate"]) || text(it["dc:date"]) || text(it["published"]) || text(it["updated"]),
      feed.lang === "vi" ? 420 : 0,
    );
    if (!title || !url || !publishedAt || !isPlausible(publishedAt)) continue;
    const rawDesc = text(it["description"]) || text(it["summary"]) || text(it["content"]);
    let desc = stripHtml(rawDesc);
    if (normalizeTitle(desc) === normalizeTitle(title)) desc = "";
    if (desc.length > MAX_DESC) desc = desc.slice(0, MAX_DESC).replace(/\s+\S*$/, "") + "…";
    const enclosureType = attr(it["enclosure"], "type");
    const enclosureImg =
      !enclosureType || enclosureType.startsWith("image") ? attr(it["enclosure"], "url") : "";
    const imgRaw =
      enclosureImg ||
      attr(it["media:content"], "url") ||
      attr(it["media:thumbnail"], "url") ||
      (/<img[^>]+src=["']([^"']+)["']/i.exec(rawDesc)?.[1] ?? "");
    const image = imgRaw ? httpsImage(imgRaw) : undefined;
    const item: NewsItem = {
      id: hashId(url),
      title,
      url,
      source: feed.publisher,
      sourceId: feed.id,
      category: feed.category,
      publishedAt,
    };
    if (desc) item.description = desc;
    if (image) item.image = image;
    out.push(item);
  }
  return out;
}

/** Dedupe by canonical URL and normalized title; keep the first seen, then sort newest first. */
export function dedupeAndSort(items: NewsItem[]): NewsItem[] {
  const urls = new Set<string>();
  const titles = new Set<string>();
  const out: NewsItem[] = [];
  for (const it of items) {
    const t = normalizeTitle(it.title);
    if (urls.has(it.url) || titles.has(t)) continue;
    urls.add(it.url);
    titles.add(t);
    out.push(it);
  }
  return out.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}
