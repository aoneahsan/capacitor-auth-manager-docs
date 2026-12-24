# Search fix log

What was wrong in search, what changed, and how each change is checked. Newest first.

## Lighter first load · 2026-12-23

Status: live, gh-pages 1d92f5c1 (main 13ec16e); 16 files on the live site equal the build.

SEO-34, blocking time on the home page. The first layout covered the whole page, 1,877 objects, and most of its 98 ms went on waiting for the font of each text size. The lower sections now wait: they are laid out one at a time in idle moments after the page has loaded, and a press on a section link lays out the rest first, so it lands on its heading.

## Lighter first load · 2026-12-23

Status: live, gh-pages 4b95c88f (main c43765a); 16 files on the live site equal the build.

SEO-34, the blocking time. Code samples stay as served while a page starts; their buttons come alive one by one after the first touch, key or wheel turn, or after 8 seconds, and at once under the mouse (`src/theme/CodeBlock/`). Local mobile Lighthouse on the home page: blocking time 128-208 ms to 28-140 ms.

## Lighter first load · 2026-12-23

Status: live, gh-pages 513e57ca (main 3984387); 4 files on the live site equal the build.

SEO-33 and SEO-34, the speed checks. The home page's start-up script goes from 514,966 to 410,044 bytes: React sits in its own file, the code highlighter loads with the first code block, and links on screen are fetched one at a time. Long pages lay out their lower blocks as they come near, and a section link lays out the whole page first so it lands on its heading. Text links are underlined and the light code colours reach 4.5:1.

## 2026-12-20: rival facts read again, and footer link contrast

Status: live since 2026-12-20, commit `02493ea`, gh-pages `c5d0b6ea`. Seen at 1440 and 390; live pages match the build; IndexNow 200.

| What was wrong | What changed | Where |
| --- | --- | --- |
| The comparison data was 43 days old | All 14 rivals were read again on their own pricing pages, READMEs and npm registry entries, and carry 2026-12-20. Changed: @capacitor-firebase/authentication 9.0.0, @capgo/capacitor-social-login 9.0.3, @capacitor-community/facebook-login 9.0.0, better-auth 1.7.31; Clerk gains a Business plan at $300 a month and lists 28 social connections. No comparison page is published from this data yet, so no page changed. | `docs-data/comparison-hub/` |
| Footer links and the copyright line were `rgb(168, 85, 247)` on the footer slate `#303846`, 3.0:1, in both themes | `.footer--dark` now sets the link colour to `#d8b4fe` (6.7:1) and the hover colour to `#e9d5ff` (8.7:1), lighter steps of the same purple. | `src/css/custom.css` |

Check: `yarn typecheck` passes. Live proof: live 2026-12-20. Retest: read the computed colour of `.footer__link-item` on any page and expect `rgb(216, 180, 254)`.

## 2026-12-20: issue #2, pages Google crawled and left out, and the missing feed

| What the issue asked | What changed | Where |
| --- | --- | --- |
| 12 pages not indexed | React, Vue, Angular, web, configuration, types, errors, auth singleton, Apple, Facebook, Slack and LinkedIn each gained sections taken from the package source. Every page is linked from the text of at least two others. | `docs/` |
| Home page with few words | The home page now says what the package does, what it leaves out, where to start, and answers six questions. | `src/pages/index.tsx`, `src/data/home.ts` |
| FEED-1 | `/feed.xml` is written by the build, dated from each page's last commit. `/feed/` is the version people read. | `plugins/site-pages.ts` |
| FEED-2 | Every page head carries the RSS link. | `docusaurus.config.ts` |
| FEED-3 | `robots.txt` lists the feed beside the sitemap. | `static/robots.txt` |
| Other products | The band before the footer and `/ecosystem/` list them, with do-follow links. | `src/components/Ecosystem/` |

Wrong facts corrected on the way: Angular 22 or later, what the web popup returns, and that Slack needs a backend.

**Check:** `yarn build` ends with `yarn seo:contract` (`plugins/seo-contract.ts`). It reads every built page and the feed.
It was run against 14 planted defects and failed on each one.

**Pending:** whether Google indexes the 12 pages. The next Search Console check decides that.

### 2026-12-21 · seo-submit · docs

- IndexNow: 55 addresses, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-22 · seo-submit · docs

- IndexNow: 55 addresses, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-23 · seo-submit · docs

- IndexNow: 55 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: 1 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)
