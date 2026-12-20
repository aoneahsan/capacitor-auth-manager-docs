# Search fix log

What was wrong in search, what changed, and how each change is checked. Newest first.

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
