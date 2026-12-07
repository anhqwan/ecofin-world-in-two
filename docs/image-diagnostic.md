# EcoFin — Step A0: Image Source Diagnostic Report

**Measured on:** 2026-12-07 UTC (read-only live fetch of all 15 feeds in `src/lib/news/sources.ts`).
**Method:** Fetched each RSS/Atom feed (grouped by host, 300 ms host gap, 8 s timeout), extracted all image candidates (`enclosure`, `media:content`, `media:thumbnail`, `media:group`, `<img src>` in description/content), and probed up to 10 image URLs per source using `Range: bytes=0-65535` with no `Referer` header to parse real pixel dimensions from JPEG/PNG/WebP/GIF headers. For sources with URL size hints, probed 2–3 larger URL variants on 2 sample URLs (diagnostic only).

## Summary Table (All 15 Feeds)

| Source ID | Publisher | Feed HTTP | Items (Sampled) | % w/ Image | Supplying Field(s) | Typical Real Size (Declared) | Size Hint in URL? | Larger Variant Verified? | Suspected Non-Photos | Duplicates (in feed) | CORS (`ACAO`) / No-Referer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `vnexpress-kinh-doanh` | VnExpress | 200 | 60 (10) | 100% | `enclosure` + `desc:img` (same URL) | `1200×720`–`1200×800`, 1× `1080×714` (none) | Yes: `?w=1200&h=0&q=100&dpr=1&fit=crop&s=...` | No — stripping query returns `401` (signed `s=`) | 0 | 0 | `*` / 10/10 OK |
| `tuoitre-kinh-doanh` | Tuổi Trẻ | 200 | 50 (10) | 100% | `enclosure` | `1200×750` (none) | Yes: `/thumb_w/1200/` | Yes — strip `/thumb_w/1200/` → `206`, `1684×1052` / `2000×1250` | 0 | 0 | `*` / 10/10 OK |
| `thanhnien-kinh-te` | Thanh Niên | 200 | 50 (10) | 100% | `desc:img` | `600×315` (none) | Yes: `/zoom/600_315/` | Yes — `/thumb_w/1200/` & `/zoom/1200_750/` → `1200×750`; strip → `2000×1250` | 0 | 0 | `*` / 10/10 OK |
| `cafef-vi-mo` | CafeF | 200 | 50 (10) | 100% | `desc:img` | `600×315` (none) | Yes: `/zoom/600_315/` | Mixed — `/thumb_w/1200/` → `1200×630`–`675`; `/zoom/1200_750/` → `1200×750`; strip failed on `.webp` (`application/octet-stream`) | 0 real (5+ matched `avatar` filename — false positive) | 0 | `*` / 10/10 OK |
| `fed-press` | Federal Reserve | 200 | 20 (0) | 0% | none | — | — | — | 0 | 0 | — |
| `ecb-press` | ECB | 200 | 15 (0) | 0% | none | — | — | — | 0 | 0 | — |
| `cafef-ngan-hang` | CafeF | 200 | 50 (10) | 100% | `desc:img` | `600×315` (none) | Yes: `/zoom/600_315/` | Mixed — `/thumb_w/1200/` → `1200×800` / `1200×751`; strip returned `1200×800` on 1, `585×366` on 1 (small original) | 0 real (`avatar` filenames) | 0 | `*` / 10/10 OK |
| `vneconomy-tai-chinh` | VnEconomy | 200 | 50 (10) | 100% | `enclosure` + `media:content` (`1200×630`) + `media:thumbnail` (`300×168`) | `1200×630` (`1200×630` on `media:content`) | Yes: `?w=1200&h=630&mode=crop` | No — changing or stripping query returns `403` | 0 | 1 exact (2 items) | `*` / 10/10 OK |
| `cnbc-finance` | CNBC | 200 | 30 (0) | 0% | none | — | — | — | 0 | 0 | — |
| `cafef-chung-khoan` | CafeF | 200 | 50 (10) | 100% | `desc:img` | `600×315` (none) | Yes: `/zoom/600_315/` | Yes — strip → `2000×1413` / `1920×1200`; `/thumb_w/1200/` → `1200×848` / `1200×750` | 0 real (`avatar` filenames) | 0 | `*` / 10/10 OK |
| `vneconomy-chung-khoan` | VnEconomy | 200 | 50 (10) | 100% | `enclosure` + `media:content` (`1200×630`) + `media:thumbnail` (`300×168`) | `1200×630` (`1200×630`) | Yes: `?w=1200&h=630&mode=crop` | No — changing or stripping query returns `403` | 2 `.gif` URLs | 0 | `*` / 10/10 OK |
| `cafef-doanh-nghiep` | CafeF | 200 | 50 (10) | 100% | `desc:img` | `600×315` (none) | Yes: `/zoom/600_315/` | Yes — strip → `1500×937` / `1920×1200`; `/thumb_w/1200/` → `1200×750` | 0 real (`avatar` filenames) | 0 | `*` / 10/10 OK |
| `bbc-business` | BBC News | 200 | 55 (10) | 100% | `media:thumbnail` | `240×135` / `240×134` (`240×135`) | Yes: `/ace/standard/240/` | Yes — `/ace/standard/976/` → `976×549`; `/ace/standard/1024/` → `1024×576` | 0 | 2 exact (2 items each) | `*` / 10/10 OK |
| `cafef-quoc-te` | CafeF | 200 | 50 (10) | 100% | `desc:img` | `600×315` (none) | Yes: `/zoom/600_315/` | Mixed — strip → `630×394` / `1141×713`; `/thumb_w/1200/` → `1200×750` | 1 `.gif` URL (`avatar...gif`); others `avatar` false positives | 0 | `*` / 10/10 OK |
| `vneconomy-the-gioi` | VnEconomy | 200 | 50 (10) | 100% | `enclosure` + `media:content` (`1200×630`) + `media:thumbnail` (`300×168`) | `1200×630` (`1200×630`) | Yes: `?w=1200&h=630&mode=crop` | No — changing or stripping query returns `403` | 0 | 0 | `*` / 10/10 OK |

## Per-Source Notes (Verified Measurements)

1. **VnExpress (`vnexpress-kinh-doanh`)** — `https://vnexpress.net/rss/kinh-doanh.rss`
   - 60/60 items carry the exact same signed URL in both `enclosure` and `description <img>`. Formats: `image/jpeg`, `image/webp`; content-length ~42 KB–258 KB.
   - Real sizes: 8× `1200×720`, 1× `1200×800`, 1× `1080×714`. Already high-res.
   - Stripping resize/signature query params (`?w=1200&...&s=...`) returns `HTTP 401 text/html`. Must be kept verbatim.

2. **Tuổi Trẻ (`tuoitre-kinh-doanh`)** — `https://tuoitre.vn/rss/kinh-doanh.rss`
   - 50/50 items via `enclosure`. Formats: `image/jpeg`, `image/png`, `image/webp`; content-length ~187 KB–1.47 MB.
   - Real sizes: `1200×750` (9×), `1200×749` (1×). Already high-res.
   - Stripping `/thumb_w/1200/` returns `206` with full original (`1684×1052` JPEG 293 KB; `2000×1250` PNG 3.4 MB — heavier than needed).

3. **Thanh Niên (`thanhnien-kinh-te`)** — `https://thanhnien.vn/rss/kinh-te.rss`
   - 50/50 items via `desc:img`. Formats: `image/jpeg`, `image/png`; content-length ~80 KB–394 KB.
   - All 10 sampled images are `600×315` (`/zoom/600_315/`).
   - Larger variants verified on 2 samples: `/thumb_w/1200/` and `/zoom/1200_750/` both return `206` with `1200×750`; stripping `/zoom/600_315/` returns `206` with `2000×1250` (up to 3.5 MB for PNG).

4. **CafeF (5 feeds: `cafef-vi-mo`, `cafef-ngan-hang`, `cafef-chung-khoan`, `cafef-doanh-nghiep`, `cafef-quoc-te`)**
   - 250/250 items across all 5 feeds via `desc:img` on `cafefcdn.com/zoom/600_315/...`. Formats: `image/jpeg`, `image/png`, `image/webp`; content-length ~41 KB–459 KB.
   - All 50 sampled images (10 per feed) are `600×315`.
   - **Filename gotcha:** CafeF's CMS prefixes normal article cover images with `avatar<timestamp>-...` (e.g., `avatar1796625643116-...webp`). Only 1 actual `.gif` was observed (in `cafef-quoc-te`).
   - **Variant probe gotchas:**
     - Stripping `/zoom/600_315/` returned `application/octet-stream` (not `image/*`) on a `.webp` sample (`cafef-vi-mo`), and returned smaller originals (`585×366` in `cafef-ngan-hang`, `630×394` in `cafef-quoc-te`) on 2 samples.
     - `/thumb_w/1200/` returned `206` + `image/*` on all 10 tested samples (`1200×630` to `1200×848`, preserving original aspect ratio), and `/zoom/1200_750/` returned `206` + `image/*` (`1200×750`) on all 10. Note: when the underlying original is smaller than 1200 px (e.g., `585×366`), `/thumb_w/1200/` still returns a `1200×751` image (server-side upscale).

5. **VnEconomy (3 feeds: `vneconomy-tai-chinh`, `vneconomy-chung-khoan`, `vneconomy-the-gioi`)**
   - 150/150 items across all 3 feeds include 3 distinct fields: `enclosure` (`w=1200&h=630&mode=crop`), `media:content` (same `1200×630` URL with declared `width="1200" height="630"`), and `media:thumbnail` (`w=300&h=168&mode=crop`, declared `300×168`).
   - All 30 sampled `enclosure` images are `1200×630` (`image/jpeg` or `image/png`; no `content-length` header sent).
   - Modifying `h` (e.g., `h=675`) or stripping query params returns `HTTP 403 text/plain`. URLs must be kept verbatim.
   - 2 `.gif` URLs found in `vneconomy-chung-khoan`; 1 exact duplicate URL reused by 2 items in `vneconomy-tai-chinh`.

6. **BBC News (`bbc-business`)** — `https://feeds.bbci.co.uk/news/business/rss.xml`
   - 55/55 items via `media:thumbnail` with declared `width="240" height="135"`. Formats: `image/jpeg`, `image/png`; content-length ~6.7 KB–65 KB.
   - All 10 sampled images are `240×135` or `240×134` — the only feed delivering genuinely tiny thumbnails.
   - Larger variants verified on 2 samples: `/ace/standard/976/` returned `206` with `976×549` (`image/png` 859 KB, `image/jpeg` 75 KB) and `/ace/standard/1024/` returned `206` with `1024×576`.
   - 2 exact duplicate URLs reused across 2 items each within the feed.

7. **Federal Reserve (`fed-press`), European Central Bank (`ecb-press`), CNBC (`cnbc-finance`)**
   - All 3 feeds returned `HTTP 200` (20, 15, and 30 items respectively) with **0% image candidates** in the RSS/XML payload.

## Verified Measurements vs. Inferences

### Verified Measurements
- **15/15 feeds reachable** (`HTTP 200`); **12/15 feeds provide images** (100% item coverage on those 12); **3/15 feeds provide no images** (`fed-press`, `ecb-press`, `cnbc-finance`).
- **120/120 sampled images** across all 12 image-bearing feeds loaded with `HTTP 206` and `image/*` without a `Referer` header, and all 12 hosts returned `Access-Control-Allow-Origin: *`.
- **Real resolutions as delivered by RSS:**
  - Already ≥ 1080 px wide (no upgrade needed): **VnExpress** (`1080–1200 px`), **Tuổi Trẻ** (`1200×750`), **VnEconomy** (`1200×630`).
  - Medium (`600×315`): **Thanh Niên**, **CafeF** (all 5 feeds).
  - Tiny (`240×135`): **BBC News** (`bbc-business`).
- **Signed/restricted CDNs:** **VnExpress** (`401` when stripped) and **VnEconomy** (`403` when modified/stripped) reject URL rewrites.
- **Working larger variants measured:** **BBC** (`/ace/standard/976/` or `1024/`), **Thanh Niên** (`/thumb_w/1200/`), **CafeF** (`/thumb_w/1200/`, with caveat that small originals get server-upscaled and stripping `/zoom/` fails on `.webp` with `application/octet-stream`).
- **Non-photo / format flags:** Only 3 `.gif` URLs across all 680 items (`vneconomy-chung-khoan` ×2, `cafef-quoc-te` ×1). CafeF routinely uses `avatar...` in real article photo filenames.

### Inferences (for A1 / A2 planning — not yet implemented)
- **For A1 (extraction filter):** Do **not** block URLs containing `avatar` globally (it would drop CafeF cover photos); filter non-photo formats (`.gif`, `.svg`, `.ico`) and genuine tracking/icon patterns carefully. On multi-candidate feeds like VnEconomy, preferring `enclosure` / largest `media:content` over `media:thumbnail` is essential so `300×168` thumbnails are never picked over `1200×630`.
- **For A2 (URL variants):** Only **BBC** (`240→976` or `1024`), **Thanh Niên** (`/zoom/600_315/` → `/thumb_w/1200/`), and **CafeF** (`/zoom/600_315/` → `/thumb_w/1200/`) benefit from host-specific larger variants; **VnExpress**, **Tuổi Trẻ**, and **VnEconomy** already deliver `1080–1200 px` and VnExpress/VnEconomy reject modified URLs.
- **Why the hero was blurry before:** BBC (`240×135`) and CafeF/Thanh Niên (`600×315`) were the primary sources below hero resolution, and `600×315` in particular is wide enough to look plausible at a glance while still upscaling in large hero slots.