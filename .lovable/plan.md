# ECONOMY AI — Build Plan (single efficient pass)

Vietnamese-first, Guardian-inspired editorial finance platform. Frontend prototype with clearly labeled sample data, demo AI, browser-stored bookmarks/watchlist. No backend, no paid APIs.

## Visual system
- Deep navy primary, warm off-white background, light gray rules, restrained green/red.
- Fonts: Playfair Display (headlines), Source Serif 4 (long-form), Source Sans 3 (UI, tabular numbers).
- Thin dividers, column grids, minimal radius, no gradients/glass.
- Photos: real Unsplash photographs (hot-linked, credited "Ảnh: Unsplash / tên tác giả"), never AI images. Neutral placeholder if one fails.

## Pages
- `/` Home: sample-labeled market ticker (VN-Index, VN30, HNX, S&P 500, Nasdaq, Dow, Gold, USD/VND, BTC), featured story + 3 secondary + latest list, category filter, market insights, editor's picks.
- `/markets` Markets: VN / US / Global sections, selected stocks, line charts with 1D–ALL filters, asset detail panel, watchlist star.
- `/news/$category` Economics, Finance, Business, Investing listings (filterable).
- `/article/$slug` Long-form article: hero photo, byline, body, small chart, related, bookmark, share (copy link).
- `/knowledge` Knowledge Hub: 4 groups / subtopics, search, dictionary A–Z.
- `/knowledge/$slug` Concept page: definition, simple VN explanation, technical, formulas + variables, worked example, applications, related, references. 14 concepts (GDP, CPI/Inflation, Monetary Policy, Interest Rate, Revenue, EBITDA, Market Cap, Enterprise Value, P/E, NPV, WACC, DCF, Bond Yield, Diversification).
- `/assistant` AI Assistant in clearly marked Demo mode: suggested questions, predefined answers matched by keyword, history, copy button, related concepts.
- `/saved` Profile/Saved: bookmarks, watchlist, recently viewed.
- Global header (nav, search with suggestions dialog, watchlist, profile) + footer with disclaimer.

## Content honesty
- All prices labeled "Dữ liệu mẫu — không phải thời gian thực".
- News articles labeled as sample editorial content; no fake agency attributions.
- Assistant labeled "Chế độ demo".

## Technical
- Data in `src/data/*.ts` (markets, articles, concepts, assistant) behind small accessor functions so real APIs can replace them later.
- Charts via recharts with seeded generated series.
- localStorage hooks for bookmarks/watchlist/recent (read after hydration).
- Each route gets its own head() metadata; vi locale formatting via Intl.
