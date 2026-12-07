import { describe, expect, it } from "vitest";
import { XMLParser } from "fast-xml-parser";
import { itemsFromFeed } from "@/lib/news/normalize";
import type { FeedSource } from "@/lib/news/sources";

const feed: FeedSource = {
  id: "vneconomy-tai-chinh",
  publisher: "VnEconomy",
  section: "Tài chính",
  url: "https://example.com/feed",
  category: "finance",
  lang: "vi",
};

const parse = (xml: string) =>
  new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", parseTagValue: false }).parse(
    xml,
  ) as Record<string, unknown>;

const item = (body: string) =>
  itemsFromFeed(
    parse(
      `<rss><channel><item><title>Real feed story</title><link>https://example.com/story</link><pubDate>Wed, 02 Dec 2026 08:00:00 +0700</pubDate>${body}</item></channel></rss>`,
    ),
    feed,
  )[0];

describe("publisher image extraction", () => {
  it("chooses the large declared media:content over a small thumbnail", () => {
    const result = item(`
      <enclosure url="https://img.example.com/large.jpg?w=1200&amp;h=630" type="image/jpeg" />
      <media:group>
        <media:content url="https://img.example.com/large.jpg?w=1200&amp;h=630" width="1200" height="630" />
        <media:thumbnail url="https://img.example.com/small.jpg?w=300&amp;h=168" width="300" height="168" />
      </media:group>`);
    expect(result?.image).toContain("large.jpg");
    expect(result?.image).not.toContain("small.jpg");
  });

  it("excludes GIFs, icons, trackers, and tiny declared images but keeps CafeF avatar photos", () => {
    const result = item(`
      <description><![CDATA[
        <img src="https://img.example.com/animation.gif" width="1200" height="630" />
        <img src="https://img.example.com/favicon.ico" />
        <img src="https://img.example.com/tracking/pixel.jpg" />
        <img src="https://img.example.com/tiny.jpg" width="80" height="80" />
        <img src="https://img.example.com/avatar1796625643116-real-story.webp" />
      ]]></description>`);
    expect(result?.image).toBe("https://img.example.com/avatar1796625643116-real-story.webp");
  });

  it("uses the largest declared description image when no feed enclosure exists", () => {
    const result = item(`
      <description><![CDATA[
        <img src="https://img.example.com/first.jpg" width="600" height="315" />
        <img src="https://img.example.com/second.jpg" width="1200" height="750" />
      ]]></description>`);
    expect(result?.image).toBe("https://img.example.com/second.jpg");
  });

  it("falls back to a description image when no media field is available", () => {
    const result = item(
      `<description><![CDATA[<img src="https://img.example.com/fallback.jpg" />Excerpt]]></description>`,
    );
    expect(result?.image).toBe("https://img.example.com/fallback.jpg");
  });
});
