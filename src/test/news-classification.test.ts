import { describe, expect, it } from "vitest";
import { classifyArticle, classifiedStory } from "@/lib/news/classification";
import { itemsFromFeed } from "@/lib/news/normalize";
import { FEEDS } from "@/lib/news/sources";
import { bookmarkSnapshot, bookmarkStory } from "@/lib/bookmarks";

const feed = FEEDS.find((f) => f.id === "cafef-quoc-te");
const domestic = {
  title: "Đoàn Hải Trung là ai: Cựu học sinh Amsterdam sinh năm 2001, 20 tuổi đã làm Giám đốc Phở Thìn Hà Nội, bị ông Đoàn Trọng Thìn phủ nhận là 'truyền nhân'",
  description: "Trước khi mâu thuẫn nổ ra, Đoàn Hải Trung từng xuất hiện trên truyền thông và mạng xã hội với vai trò gắn khá chặt với Phở Thìn 13 Lò Đúc.",
  url: "https://cafef.vn/doan-hai-trung-la-ai-cuu-hoc-sinh-amsterdam-sinh-nam-2001-20-tuoi-da-lam-giam-doc-pho-thin-ha-noi-bi-ong-doan-trong-thin-phu-nhan-la-truyen-nhan-18826120715381125.chn",
  sourceId: "cafef-quoc-te",
  category: "world" as const,
};
describe("Conservative article geography", () => {
  it("routes the real domestic Phở Thìn subject to Vietnam even if an international feed carries it", () => {
    expect(classifyArticle(domestic).category).toBe("vietnam");
  });
  it("keeps the currently reproduced Phở Thìn Tokyo event in World", () => {
    expect(classifyArticle({ ...domestic,
      title: "Phở Thìn từng được bán với giá 200.000đ/bát từ 7 năm trước: Vì sao lúc ấy vẫn được coi là rẻ?",
      description: "Đó là vì tô phở ấy được bán ở Tokyo, một trong những thành phố đắt đỏ bậc nhất thế giới.",
      url: "https://cafef.vn/pho-thin-tung-duoc-ban-voi-gia-200000d-bat-tu-7-nam-truoc-vi-sao-luc-ay-van-duoc-coi-la-re-188261208083159369.chn",
    }).category).toBe("world");
  });
  it("does not turn a passing Vietnam mention into domestic coverage", () => {
    expect(classifyArticle({ ...domestic, title: "Quốc gia láng giềng Việt Nam được Trung Quốc xây tuyến đường cao tốc dài gần 187 km", description: "Dự án ở Campuchia, quốc gia láng giềng Việt Nam." }).category).toBe("world");
  });
  it("preserves genuinely global coverage", () => {
    expect(classifyArticle({ ...domestic, title: "OECD nâng dự báo tăng trưởng kinh tế toàn cầu năm 2026 lên 3,2%", description: "Triển vọng kinh tế toàn cầu, gồm Việt Nam." }).category).toBe("world");
  });
  it("recognizes a domestic company subject without a city in the headline", () => {
    expect(classifyArticle({ ...domestic, title: "FPT tăng lợi nhuận", description: "Doanh nghiệp FPT công bố doanh thu tại Việt Nam." }).category).toBe("vietnam");
  });
  it.each(["Hà Nội tính lấy vốn từ đâu để phát triển mạng lưới metro?", "TP HCM lần đầu thu ngân sách hơn một triệu tỷ đồng"])("recognizes a strong local event: %s", (title) => {
    expect(classifyArticle({ ...domestic, title, description: "Thành phố đầu tư cơ sở hạ tầng." }).category).toBe("vietnam");
  });
  it("keeps an ambiguous comparison in the configured section with a reason", () => {
    const result = classifyArticle({ ...domestic, title: "Hà Nội và Tokyo: hai cách tiếp cận", description: "So sánh kinh nghiệm." });
    expect(result).toEqual({ category: "world", reason: "ambiguous-local-context-keep-feed-hint" });
  });
  it("does not rewrite finance/economy/markets topic desks", () => {
    expect(classifyArticle({ ...domestic, category: "markets" }).category).toBe("markets");
  });
  it("moves an explicit foreign subject out of a Vietnam business feed", () => {
    expect(classifyArticle({ ...domestic, category: "vietnam", title: "Thương vụ sáp nhập Tesla - SpaceX đổ bể", description: "Hai công ty cùng do Elon Musk lãnh đạo dừng đàm phán." }).category).toBe("world");
  });
  it("requires matching publisher URL context for a local override", () => {
    expect(classifyArticle({ ...domestic, url: "https://example.org/article" }).category).toBe("world");
  });
  it("normalizes before sections, search and related-story filters; retains identifiers", () => {
    if (!feed) throw new Error("Missing configured feed");
    const items = itemsFromFeed({ rss: { channel: { item: { title: domestic.title, description: domestic.description, link: domestic.url, pubDate: "Mon, 07 Dec 2026 15:38:00 +0700" } } } }, feed);
    expect(items[0]).toMatchObject({ category: "vietnam", sourceId: "cafef-quoc-te", url: domestic.url });
    expect(items.filter((i) => i.category === "world")).toHaveLength(0);
  });
  it("corrects stale reads and old bookmark displays without mutating stored snapshots", () => {
    const item = { ...domestic, id: "pho-domestic", source: "CafeF", publishedAt: "2026-12-07T08:38:00Z" };
    expect(classifiedStory(item).category).toBe("vietnam");
    expect(bookmarkSnapshot(item).category).toBe("vietnam");
    const snapshot = { ...bookmarkSnapshot(item), category: "world" as const };
    expect(bookmarkStory(snapshot).category).toBe("vietnam");
    expect(snapshot.category).toBe("world");
  });
});