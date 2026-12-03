import { describe, expect, it } from "vitest";
import { XMLParser } from "fast-xml-parser";
import { canonicalUrl, dedupeAndSort, itemsFromFeed, parseDate } from "@/lib/news/normalize";
import type { FeedSource } from "@/lib/news/sources";

const feed: FeedSource = {
  id: "t",
  publisher: "Test Pub",
  section: "S",
  url: "https://x",
  category: "economy",
  lang: "en",
};
const parse = (xml: string) =>
  new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", parseTagValue: false }).parse(
    xml,
  ) as Record<string, unknown>;

const RSS = `<?xml version="1.0"?><rss><channel>
<item><title><![CDATA[Rates held &amp; steady]]></title><link>https://ex.com/a?utm_source=rss#top</link>
<description><![CDATA[<a href="x"><img src="https://img.ex.com/a.jpg"></a>Central bank keeps rates.]]></description>
<pubDate>Wed, 02 Dec 2026 08:00:00 +0700</pubDate></item>
<item><title>No date</title><link>https://ex.com/b</link></item>
<item><title>Newer</title><link>https://ex.com/c</link><pubDate>Wed, 02 Dec 2026 09:00:00 +0700</pubDate></item>
</channel></rss>`;

describe("feed normalization", () => {
  const items = itemsFromFeed(parse(RSS), feed);

  it("keeps the original title, source and canonical URL", () => {
    expect(items[0]?.title).toBe("Rates held & steady");
    expect(items[0]?.source).toBe("Test Pub");
    expect(items[0]?.url).toBe("https://ex.com/a");
  });

  it("takes the image and excerpt from the feed only", () => {
    expect(items[0]?.image).toBe("https://img.ex.com/a.jpg");
    expect(items[0]?.description).toBe("Central bank keeps rates.");
    expect(items[1]?.image).toBeUndefined();
    expect(items[1]?.description).toBeUndefined();
  });

  it("drops items without a publication date instead of inventing one", () => {
    expect(items.map((i) => i.title)).not.toContain("No date");
    expect(parseDate("not a date")).toBeNull();
  });

  it("dedupes by URL and title and sorts newest first", () => {
    const dup = { ...items[0]!, id: "z", url: "https://other.com/x", title: "RATES held, steady!" };
    const out = dedupeAndSort([...items, dup, items[1]!]);
    expect(out.map((i) => i.title)).toEqual(["Newer", "Rates held & steady"]);
  });

  it("reads zoneless timestamps in the publisher's local time", () => {
    expect(parseDate("12/3/2026 9:41:00 AM", 420)).toBe("2026-12-03T02:41:00.000Z");
    expect(parseDate("Wed, 02 Dec 2026 08:00:00 +0700", 420)).toBe("2026-12-02T01:00:00.000Z");
  });

  it("rejects non-web URLs", () => {
    expect(canonicalUrl("javascript:alert(1)")).toBeNull();
  });
});
