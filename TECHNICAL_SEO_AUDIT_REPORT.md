# Technical SEO Audit Report: brandedgenius.de

**Date:** 2026-12-10
**Branch:** `feature/technical-seo-indexing-fixes` (from `main` at `0ddd25b`)
**Fix commit:** `b5eaf50` (`fix: resolve technical SEO and Google indexing issues`)
**Scope:** the Next.js 16 site in this repository, which has served brandedgenius.de (on Vercel) since the move from WordPress on 2026-11-24.

---

## 1. Executive summary

The live site is technically in good shape. Every page in the sitemap answers 200, carries a canonical tag pointing at itself, is indexable, and has exactly one H1. No internal link is broken or goes through a redirect, and every page is linked from at least five others. The domain variants are consolidated: `http://` and `www.` both redirect permanently to `https://brandedgenius.de/`.

Most of the 217 "not indexed" entries in Search Console are expected leftovers from the November migration, not live defects:

- **Old WordPress and Framer addresses** that now redirect permanently to their successors.
- **Junk URLs that never were pages**, which correctly answer 404. These are CSS values from the old Framer site that crawlers misread as links, such as `/0px` and `/255,%20255,%20255`.

The audit found and fixed four real defects:

| # | Defect | Fix |
|---|---|---|
| 1 | Three glossary articles were published twice under two addresses each, word for word identical. Google had to pick a canonical for each pair itself. | Each duplicate now redirects permanently to its twin and is removed from the sitemap and glossary. |
| 2 | 24 redirects were **temporary (307)** although they are final. | All 24 are permanent (308) now. |
| 3 | `/favicon.ico` answered **404**. | A real `favicon.ico` is added. |
| 4 | Blog list, glossary and legal pages showed breadcrumbs but had **no breadcrumb structured data**. | `BreadcrumbList` added, matching the visible trail exactly. |

The largest group, **"Crawled – currently not indexed" (94)**, cannot be solved in code. The pages are technically sound; Google is choosing not to index them for content reasons. Section 9 covers this.

> **Note:** these changes improve what Google finds on its next crawl. They do not by themselves get anything indexed, and nothing in this report claims that indexing has been restored. Search Console numbers will only move after deployment, re-crawling and validation (see section 13).

---

## 2. Initial Google Search Console issues (baseline)

Indexed: **193** · Not indexed: **217**

| Issue | Pages |
|---|---:|
| Page with redirect | 64 |
| Not found (404) | 42 |
| Excluded by noindex tag | 5 |
| Access forbidden (403) | 2 |
| Other 4xx issue | 1 |
| Blocked by robots.txt | 1 |
| Alternate page with proper canonical | 1 |
| Crawled – currently not indexed | 94 |
| Duplicate – Google chose different canonical | 11 |
| Discovered – currently not indexed | 3 |

---

## 3. How the audit was done

I had **no access to Search Console itself**, so the per-issue URL lists were not available. To reconstruct the URLs Google has seen, the audit used three sources:

1. **The live sitemap** (158 URLs). Each one was fetched and checked for status, canonical, robots meta, `X-Robots-Tag`, H1, title and description.
2. **A full crawl of internal links** from every sitemap page. Every link target was checked.
3. **Every URL the Internet Archive has recorded for the domain** (656 unique addresses). This covers the old WordPress and Framer URLs Google knows about. Each was followed hop by hop through its full redirect chain.

The same checks were then repeated against a **local production build of this branch**, and the results were compared with the live baseline.

Two caveats on method:

- **The live crawl was rate-limited.** About 1,500 requests into it, Vercel's firewall began challenging the audit's IP address (HTTP 403 with `x-vercel-mitigated: challenge`). All later tests ran against the local build.
- **Tools that were not available:** Search Console, the URL Inspection tool, Lighthouse and CrUX field data. Results that depend on them are marked *Unable to Verify*.

---

## 4. Root causes identified

| Area | Finding | Evidence |
|---|---|---|
| Duplicate canonical | Three glossary posts were saved twice by WordPress, minutes apart, under different slugs. Body, title, H1 and description are identical. | 8-word-shingle similarity of 1.00, 1.00 and 0.92. WordPress post IDs 1306/1308, 1274/1276 and 1386/1388. |
| Redirects | 24 redirects used `permanent: false` (307), although none of their sources will ever be served again: `/v1/`–`/v11/`, `/konzept-1/`–`/konzept-6/`, `/de/…` and `/en/<German folder>/`. | `.next/routes-manifest.json` |
| Redirect chains | An old **slashless** address takes two hops, e.g. `/about` → `/about/` → `/uber-uns/`. Next.js's built-in trailing-slash redirect runs before the site's own redirects. Every hop is permanent. | 422 of 656 archive URLs have this shape. None has more than two redirects. |
| 404 | Of the 140 archive URLs that end in 404, 99 are CSS fragments and 28 are encoded junk from the old Framer HTML. The rest are speculative tool or feed paths such as `/.well-known/…`, `/ads.txt` and `/atom.xml`. The one real miss was `/favicon.ico`. | `live_archive.json` (audit data, not committed) |
| 403 | Vercel's firewall answers suspicious traffic with a 403 challenge. | `x-vercel-mitigated: challenge` headers observed |
| Crawled, not indexed | 141 of the 158 sitemap pages are blog and glossary articles migrated from WordPress, many on generic AI-glossary topics. They are technically clean, so the limiting factor is content value and uniqueness, not code. | See section 9 |

---

## 5. Affected URLs and routes investigated

- **All 158 live sitemap URLs:** the six pages in German and English, the blog list, the glossary, the three legal pages, 49 blog posts and 92 glossary posts.
- **All 656 archived URLs** for the domain, including 469 legacy redirects from `src/content/wp/redirects.json`.
- **Common WordPress, feed and query URLs:** `/wp-admin/`, `/wp-json/`, `/feed/`, `/?p=…`, `/?s=…`, `/author/…`, `/tag/…`, `/sitemap_index.xml` and URLs with `utm_` parameters.
- **Error behaviour:** English addresses of German-only pages, the 404 template, and `.env` and other private paths.
- **Site configuration:** `next.config.ts` (redirects, rewrites, the `X-Robots-Tag` header for `vercel.app`), `src/app/robots.ts`, `src/app/sitemap.ts`, `src/lib/seo.ts`, `src/app/[lang]/layout.tsx`, `src/app/global-not-found.tsx` and `src/components/pages/wp/*`.

---

## 6. Changes implemented

### 6.1 Duplicate glossary posts retired

In each pair, the copy whose slug matches its title stays. The other redirects permanently (308) to it:

| Retired (now redirects) | Kept |
|---|---|
| `/wikipedia/verantwortung-und-herausforderungen-in-der-kunstlichen-intelligenz/` | `/wikipedia/verantwortung-und-herausforderungen-der-ki-ethik/` |
| `/wikipedia/ki-modelliert-bestimmte-aufgaben/` | `/wikipedia/optimierung-von-ki-modellen/` |
| `/wikipedia/ai-verlustfunktion/` | `/wikipedia/verlustfunktion-warum-sie-essentiell-fur-das-modelltraining-ist/` |

- **One list drives everything.** The three redirects live in `redirects.json` with `why: "duplicate post"`. `src/content/wp/index.ts` reads that list and leaves the retired copies out of the glossary, the sitemap, the static pages and the "Weitere Begriffe" links.
- **No new chains.** Three existing `/en/wikipedia/…` redirects pointed at the retired copies. They were retargeted straight to the kept posts.
- **No internal links affected.** No post body links to a retired address (checked).

### 6.2 Temporary redirects made permanent

`next.config.ts` changes 24 redirects from `permanent: false` (307) to `permanent: true` (308): `/v1/`–`/v11/`, `/konzept-1/`–`/konzept-6/`, `/de/`, `/de/<page>/`, `/de/<cat>/<slug>/` and `/en/{leistungen,ki-workshop,uber-uns,kontakt}/`. Sources and destinations are unchanged.

### 6.3 Favicon

`src/app/favicon.ico` is new: 16, 32 and 48 px, rendered from the existing `src/app/icon.svg`. Next.js serves it at `/favicon.ico` and adds the `<link rel="icon">` next to the SVG icon.

### 6.4 Breadcrumb structured data

`breadcrumbGraph()` is new in `src/lib/seo.ts`. The `Crumbs` component in `wp.tsx` emits it when given the page's own address, which it now gets on the blog list, the glossary and the three legal pages. The schema is item for item what the visible breadcrumb shows. Posts are unchanged: they already carry a `BreadcrumbList` inside `postGraph`, and each still has exactly one.

---

## 7. Files modified

| File | Change |
|---|---|
| `next.config.ts` | 24 redirects: `permanent: false` → `true`, with a comment explaining why. |
| `src/content/wp/redirects.json` | 3 duplicate-post redirects added; 3 `/en/wikipedia/…` destinations retargeted to the kept posts. |
| `src/content/wp/index.ts` | Imports `redirects.json` and filters retired duplicates out of `POSTS`. Everything derived from it follows: `BLOG`, `WIKI`, `postAt`, `related`, the sitemap and the static params. |
| `src/lib/seo.ts` | New `breadcrumbGraph()` helper. |
| `src/components/pages/wp/wp.tsx` | `Crumbs` takes an optional `here` and emits matching JSON-LD; set on the blog list, the glossary and the legal pages. |
| `src/app/favicon.ico` | New file. |
| `TECHNICAL_SEO_AUDIT_REPORT.md` | This report. |

Nothing was changed in the page design, copy, robots rules, canonicals, access control or the 469 legacy redirects, apart from the three retargets above.

---

## 8. Issue-by-issue status

| GSC issue (count) | Status | What was found and done |
|---|---|---|
| Duplicate – Google chose different canonical (11) | **Partially Fixed** | Three word-for-word duplicate pairs (6 URLs) are resolved by 308 to one copy each. The remaining entries could not be identified without the Search Console list. On this site the likely candidates are query-string variants (`?p=`, `utm_`) and `http`/`www` variants. All of those already resolve to one canonical, which is correct behaviour. |
| Page with redirect (64) | **Partially Fixed** | The redirects themselves are intended: old WordPress and Framer addresses, `www`/`http` variants, slashless addresses. "Page with redirect" is Google confirming it followed them. **Fixed:** the 24 temporary 307s are now 308. **Remaining:** slashless old addresses take two hops (low impact, see 12.3). The proposal to change 113 redirects to `/blog/` is in 12.2 and needs approval. |
| Not found (404) (42) | **Fixed** (favicon) / **Intentional – No Action Required** (rest) | `/favicon.ico` now answers 200. Every other 404 found is a path that never was a page (CSS fragments, encoded junk, speculative tool and feed paths), so 404 is the right answer. None were redirected to the homepage. |
| Excluded by noindex tag (5) | **Intentional – No Action Required** (exact list: **Unable to Verify**) | The only `noindex` the site sends is on its 404 page and on the `vercel.app` preview host (`X-Robots-Tag`). Both are intended. Every sitemap page is indexable. |
| Access forbidden (403) (2) | **Requires Manual Action** | No code path returns 403. Vercel's firewall does, as a bot challenge (observed during this audit). Check the Vercel firewall settings (12.1). |
| Other 4xx issue (1) | **Unable to Verify** | No other 4xx status was found on any tested URL. The Search Console list is needed. |
| Blocked by robots.txt (1) | **Intentional – No Action Required** | The current `robots.txt` blocks nothing. The entry most likely dates from the old WordPress `robots.txt`, which typically disallowed `/wp-admin/`. That path now 404s. |
| Alternate page with proper canonical (1) | **Intentional – No Action Required** | Google found a variant (for example with a query string) and honoured its canonical. |
| Crawled – currently not indexed (94) | **Requires Manual Action** (partly improved) | Technically every page is sound: 200, self-canonical, server-rendered, one H1, at least 5 inbound links, in the sitemap. Removing three duplicate articles helps a little. The rest is content quality (section 9). |
| Discovered – currently not indexed (3) | **Unable to Verify** | Every sitemap page is linked internally and listed in the sitemap. These are most likely URLs Google queued but has not crawled yet. That usually resolves on its own. |

---

## 9. Issues requiring manual intervention

### 9.1 "Crawled – currently not indexed" (94): content, not code

The site serves 141 migrated articles: 49 blog posts and 92 glossary entries. Many cover generic AI terms (TensorFlow, Fine-Tuning, Verlustfunktion, Zero-Shot …) at about 700–800 words. Thousands of sites cover the same terms. When Google crawls such pages and does not index them, it is judging their value, not their markup. Code cannot change that without inventing content, which this audit deliberately did not do.

Recommended editorial actions, in order of effect:

1. **Consolidate overlapping articles.** For example, `/wikipedia/tensor-flow-die-plattform-fur-modernes-maschinelles-lernen/` and `/wikipedia/tensor-flow-die-vielseitige-plattform-fur-maschinelles-lernen/` cover the same topic and share their meta description.
2. **Add first-hand substance** to the articles that matter for the business: Branded Genius's own examples, screenshots, and process notes from real projects.
3. **Retire low-value glossary entries** that will never rank. Use a 301 to a related entry, or a 410.
4. **Link from the service pages** to the few articles that support each service.

### 9.2 403s: Vercel firewall

In the Vercel dashboard under Project → Firewall, check three things:

- No custom rule or rate limit challenges **verified bots**. Vercel's "Bot Protection" lets verified Googlebot through by default; a custom rule can override that.
- **Attack Challenge Mode** is not left on.
- The **Firewall log** for the two 403 URLs, once you have them from Search Console.

---

## 10. Intentional exclusions (left as they are)

| What | Why |
|---|---|
| `noindex` on the 404 page | Error pages must not be indexed. |
| `X-Robots-Tag: noindex` on `*.vercel.app` | Keeps the preview out of search, so only brandedgenius.de is indexed. |
| 404 for CSS-fragment and junk URLs | They never were pages. Redirecting them would create soft 404s. |
| English addresses of the German-only blog, glossary and legal pages | They redirect permanently to the German pages (legacy map). |
| Long post titles with the old tagline "– KI-Automatisierung und digitale Transformation" | Kept word for word after the move on purpose (see the comment in `src/lib/seo.ts`). See recommendation 12.4. |
| `robots.txt` allows everything | There are no private or admin routes on this site to protect. |

---

## 11. Testing results

All tests ran on this branch against a local production build (`next build` and `next start`).

| Test | Result |
|---|---|
| `tsc --noEmit` | ✅ No errors |
| `npm run lint` | ✅ No new findings. The same 2 pre-existing findings remain in untouched files: `concepts/paper/paper.tsx` and `concepts/system/system.tsx`. |
| `npm run build` | ✅ Succeeds (see 12.6 about the Next.js security notice) |
| Automated tests | ℹ️ The project has no test suite. Verification used the HTTP checks below. |
| Sitemap URLs | ✅ 155 (was 158; the 3 duplicates were removed). All 200, self-canonical, indexable, one H1 each. |
| `sitemap.xml` | ✅ Well-formed XML. Every URL is `https://brandedgenius.de/…/`. |
| `robots.txt` | ✅ Valid, allows all, points to the sitemap |
| Duplicate titles | ✅ 0 (was 3 pairs) |
| Internal links | ✅ 155 pages crawled. 0 broken or redirecting links, 0 orphan pages. |
| 656 archived URLs: outcome vs. live | ✅ Exactly 7 changed: the 6 duplicate addresses now 308 to their kept twin, and `/favicon.ico` 404 → 200. Everything else is identical. |
| Redirect types | ✅ 0 temporary (307) hops remain. At most 2 redirects per URL. No loops. |
| Retired duplicates | ✅ Single 308 hop to the kept post. Kept posts answer 200. |
| `/favicon.ico` | ✅ 200 `image/x-icon`, linked in `<head>` |
| Breadcrumb JSON-LD | ✅ Parses; matches the visible trail on `/blog/`, `/wikipedia/`, `/impressum/`, `/agb/` and `/datenschutzerklarung/`. Posts have exactly one. |
| 404 and private paths | ✅ `/does-not-exist/`, `/0px/`, `/.env` and `/wp-admin/` answer 404 with `noindex` |
| Core Web Vitals, LCP, INP, CLS | ⚠️ **Unable to Verify.** No Lighthouse or field data in this environment. Use PageSpeed Insights or the Search Console CWV report after deployment. |
| Live behaviour of this branch | ⚠️ Not deployed (as instructed). Verify on the Vercel preview after pushing. |

---

## 12. Remaining recommendations

1. **Vercel firewall:** see 9.2.
2. **Proposal that needs approval: 113 "no successor" redirects.** Old Framer posts with no equivalent on the new site redirect to `/blog/`, and four go to `/wikipedia/`. Google usually treats an article redirected to a list page as a soft 404. Answering **410 Gone** for them is more honest and drops them from the index faster. This changes major redirect behaviour, so it was **not** implemented.
3. **Two-hop chains for slashless old addresses** (e.g. `/about`). Google follows chains this short without loss. Collapsing them needs either `vercel.json` redirects, which Vercel applies before Next.js, or `skipTrailingSlashRedirect` plus custom trailing-slash handling. Both are bigger routing changes than the benefit justifies right now. Revisit only if Search Console flags chains.
4. **Titles:** 142 of 155 titles exceed 60 characters because of the old tagline. Once rankings have settled after the move, replacing "– KI-Automatisierung und digitale Transformation" with " | Branded Genius" via `fullTitle()` would give shorter, branded titles.
5. **Content:** see 9.1.
6. **Next.js 16.4.4** has a known security advisory, flagged on every build. Upgrade on a separate branch.

---

## 13. Google Search Console validation instructions

Do these after this branch is reviewed, merged and deployed:

1. **Sitemaps → `sitemap.xml` → Resubmit.** It now has 155 URLs.
2. **URL Inspection** on one retired duplicate, e.g. `/wikipedia/ai-verlustfunktion/`. It should show "Page with redirect" to the kept post. Then on the kept post: request indexing.
3. **Pages report → "Duplicate, Google chose different canonical" → Validate fix.**
4. **Pages report → "Not found (404)".** Check the examples. Expected: only junk URLs and nothing real (the favicon is fixed). No validation is needed for intended 404s.
5. **"Access forbidden (403)"** → note the two URLs and check them against the Vercel firewall log (9.2). Then **Validate fix**.
6. **"Page with redirect"** needs no action. These entries are expected and drop out over time.
7. **"Crawled – currently not indexed"** → apply the content work in 9.1 first, then **Validate fix** on the improved URLs. Validating unchanged pages will fail.
8. **Rich results test** on `/blog/` and `/impressum/` should show a valid Breadcrumb.

Validation in Search Console typically takes days to a few weeks.

---

## 14. Git branch

`feature/technical-seo-indexing-fixes`, created from an up-to-date `main` (`0ddd25b`).

Note: the earlier branch `feature/ui-nav-content-updates` is not merged into `main` yet, so it is not part of this branch. The two branches have no changed file in common (checked), so they merge independently.

## 15. Commit hash

- Fixes: `b5eaf50`, `fix: resolve technical SEO and Google indexing issues`
- Report: committed separately on the same branch, right after it

## 16. GitHub push status

**Not pushed from the audit session.** `git push` failed with `remote: No anonymous write access. fatal: Authentication failed`. The session has no GitHub credentials: the VS Code credential helper was not reachable and the `gh` CLI is not installed. Both commits exist locally on the branch. To publish it, sign in to GitHub and run:

```bash
cd brandedgenius
git push -u origin feature/technical-seo-indexing-fixes
```

Then open a pull request into `main`. Do not merge before review.
