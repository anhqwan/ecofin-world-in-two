# EcoFin Phase 2 Build 1 — focused QA

Date: 2026-12-08 UTC. Baseline: `432fce7` on the current branch.

## Scope and results

Inspected `package.json`, `tsconfig.json`, Vitest/ESLint/Vite configuration, existing tests, current page/image/language code, all content-route metadata, redirect routes, roadmap, and automatic build logs before verification. No application regressions were found; no application code, dependencies, feeds, cache, integrations, database, secrets, or design were changed.

| Check | Command / evidence | Result |
| --- | --- | --- |
| Full tests | `bunx vitest run --maxWorkers=2` | Passed: 7 files, 34 tests |
| ESLint | `bun run lint` (`eslint .`) | Exit 0: no errors, 8 existing Fast Refresh export warnings |
| Independent TypeScript check | Not executed | Environment explicitly prohibits manual project typechecks; no independent TypeScript result was available |
| Production build command | `bun run build` not executed | Environment explicitly prohibits manual project builds |
| Environment-managed build | `/tmp/observability/build-errors.log`, latest entry `2026-12-08T01:10:57Z` | `build OK`; this is not evidence that a separate `bun run build` command ran |
| Browser smoke | Python Playwright against `http://localhost:8080/` | Passed the matrix below |

The project has no typecheck script. Its actual `tsconfig.json` enables strict checking, `noEmit`, unchecked-index checking, and exact optional properties. The environment permits `oj typecheck -b --noEmit` / `tsgo -b --noEmit` generally, but its more specific rule prohibits running this project's typechecks manually. These commands were therefore not attempted. No restriction was bypassed.

## Browser evidence

Fresh Chromium contexts at **1280×1800** and **390×844**, each with **VI and EN**:

- Homepage, `/section/finance`, and real article `/story/1ihf4li1sur7q4`: **12 page checks**.
- Homepage served HTTP 200 and displayed live publisher stories (65 story links). Finance displayed 60 story links. Article showed the real headline, source, publication time, publisher excerpt, and external full-story link.
- Language toggle updated the interface; both EN and VI preferences survived full reload at both widths. Original publisher story text remained unchanged.
- Desktop category navigation and mobile menu navigation opened Finance; the menu closed after navigation. Clicking a real story opened its detail page.
- Lazy images were scrolled into view. Final confirmed counts: **42 homepage images**, **49 Finance images**, **7 article-page images**, all loaded; zero broken images or duplicate displayed URLs in normal checks.
- One initial desktop VI homepage sample was taken before all lazy images finished. A follow-up explicitly waited for every remaining image to load and confirmed all 42 at both widths.
- Forced publisher image-request failures on the same real article, in all four width/language combinations: cover became the localized typographic fallback with no broken image or overflow. Expected request-abort console messages were excluded only during this intentional failure test; runtime errors remained monitored throughout.
- No horizontal page overflow, normal console errors, or runtime errors in the tested flows.
- Reviewed desktop/mobile captures for home, Finance, article, cover, fallback, and the mobile menu. No visual regression requiring changes was found.
- The initial test harness stopped because CSS rendered fallback text uppercase; its case-sensitive assertion was corrected. This was a test-script issue, not an application defect.

Temporary scripts, captures, and raw results are under `/tmp/browser/ecofin-qa/`; they are not persistent project deliverables. Tests and lint logs are `/tmp/ecofin-qa-tests.log` and `/tmp/ecofin-qa-lint.log`.

## Remaining limitations

- The combined roadmap item remains unchecked: independent TypeScript and separately invoked production-build checks were not run due to environment restrictions. The automatic build signal passed but does not substitute for those command results.
- Eight lint warnings remain in existing UI and language-context files; no unrelated refactoring was performed.
- This was the requested focused smoke pass, not a new full responsive audit, image-source diagnostic, all-section sweep, search/sources browser audit, or publishing run.
- Optional scheduled refresh/archive remains outside scope and unconfigured.

Only this report and the roadmap were changed. The documentation commit records partial QA completion, not a claim that every requested independent command passed.