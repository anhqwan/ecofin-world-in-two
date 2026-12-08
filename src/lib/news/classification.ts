import { FEEDS, type CategoryId } from "./sources";
import type { NewsItem } from "./types";

export interface ClassificationInput {
  title: string;
  description?: string;
  url: string;
  sourceId: string;
  category: CategoryId;
}

const fold = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const localPlace = /\b(ha noi|hanoi|tp hcm|tphcm|tp ho chi minh|ho chi minh city|hcmc|da nang|quang ninh|lam dong|phu quoc|lo duc)\b/;
const localEntity = /\b(pho thin|big bowl|fpt|vinamilk|vingroup|vinhomes|vinmec|vietcombank|vietinbank|bidv|vietjet|hoa phat|masan|sunshine homes|thien long|truong gia binh|pham nhat vuong|doan hai trung|doan trong thin|johnathan hanh nguyen)\b/;
const localAction = /\b(mo|khai truong|bo nhiem|thu ngan sach|phat hanh|dau tu|doanh thu|loi nhuan|cua hang|nha may|metro|gia|ban|giam doc|chu tich|kinh doanh|khoi nghiep|appoints|opens|revenue|profit)\b/;
// Explicit overseas event locations outweigh brand origin. A Vietnamese brand abroad is not domestic.
const overseasEvent = /\b(o|tai|in|at) (tokyo|nhat ban|trung quoc|my|anh|an do|singapore|campuchia|lao|paris|london|japan|china|us|uk)\b/;
const foreignSubject = /^(?:thuong vu sap nhap )?(?:tesla|spacex|jensen huang|warren buffett|qatar|chung khoan my|gia vang the gioi|nvidia|fed|ecb|trung quoc|my|anh|nhat ban|han quoc|nga|ukraine|oecd|imf)\b/;
const globalSubject = /\b(toan cau|the gioi|global|worldwide|bitcoin|tien so)\b/;

/** Deterministic geography only; finance/economy/markets topic desks retain their publisher hint. */
export function classifyArticle(input: ClassificationInput): { category: CategoryId; reason: string } {
  const hint = input.category;
  if (hint !== "world" && hint !== "vietnam") return { category: hint, reason: "topic-feed-hint" };
  const title = fold(input.title);
  const description = fold(input.description ?? "");
  const body = `${title} ${description}`;
  let publisherContext = false;
  try {
    const feed = FEEDS.find((f) => f.id === input.sourceId);
    publisherContext = Boolean(feed && new URL(feed.url).hostname === new URL(input.url).hostname);
  } catch { /* Invalid context cannot supply evidence. */ }
  if (overseasEvent.test(body)) return { category: hint === "vietnam" && !localPlace.test(title) ? "world" : hint, reason: "explicit-overseas-event" };
  const localSubject = localPlace.test(title) || localEntity.test(title);
  const corroborated = localPlace.test(body) || localEntity.test(description);
  if (publisherContext && localSubject && localAction.test(title) && (corroborated || localEntity.test(title)) && !foreignSubject.test(title)) {
    return { category: "vietnam", reason: "domestic-subject-and-local-business-context" };
  }
  if (hint === "vietnam" && !localSubject && (foreignSubject.test(title) || globalSubject.test(title)) && !localEntity.test(description) && !localPlace.test(description) && !/\b(trong nuoc|sjc|viet nam|vietnam|nguoi viet|nong san viet)\b/.test(body)) {
    return { category: "world", reason: "explicit-foreign-or-global-subject" };
  }
  return { category: hint, reason: localSubject ? "ambiguous-local-context-keep-feed-hint" : "no-strong-geography-override" };
}

/** Reapply on reads too, including stale feed snapshots and retained bookmark snapshots. */
export function classifiedStory<T extends NewsItem>(item: T): T {
  const result = classifyArticle(item);
  return { ...item, category: result.category, classificationReason: result.reason };
}