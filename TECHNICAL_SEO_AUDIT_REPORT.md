# Technical SEO Audit Report: brandedgenius.de

**Date:** 2026-12-10
**Branch:** `feature/technical-seo-indexing-fixes` (from `main` at `0ddd25b`)
**Fix commit:** `b5eaf50` (`fix: resolve technical SEO and Google indexing issues`)
**Follow-up:** 2026-12-11, section 17 (old posts redirected to the blog list: relevant successor or 410)
**Review of the follow-up:** section 17.7 (mappings rechecked, folder catch-alls removed, real 404s for unknown post addresses)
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
2. ~~**Proposal that needs approval: 113 "no successor" redirects.**~~ **Done in the follow-up, in a refined form (section 17).** Checking the archived titles showed that many of these posts *do* have a relevant successor. They now redirect there, and the addresses with none answer 410 (36 after the review in 17.7).
3. **Two-hop chains for slashless old addresses** (e.g. `/about`). Google follows chains this short without loss. Collapsing them needs either `vercel.json` redirects, which Vercel applies before Next.js, or `skipTrailingSlashRedirect` plus custom trailing-slash handling. Both are bigger routing changes than the benefit justifies right now. Revisit only if Search Console flags chains.
4. **Titles:** 142 of 155 titles exceed 60 characters because of the old tagline. Once rankings have settled after the move, replacing "– KI-Automatisierung und digitale Transformation" with " | Branded Genius" via `fullTitle()` would give shorter, branded titles.
5. **Content:** see 9.1.
6. **Next.js 16.4.4** has a known security advisory, flagged on every build. Upgrade on a separate branch.

---

## 13. Google Search Console validation instructions

Do these after this branch is reviewed, merged and deployed:

1. **Sitemaps → `sitemap.xml` → Resubmit.** It now has 155 URLs.
2. **URL Inspection** on one retired duplicate, e.g. `/wikipedia/ai-verlustfunktion/`. It should show "Page with redirect" to the kept post. Then on the kept post: request indexing.
3. **Pages report → "Duplicate, Google chose different canonical": do not validate yet.** Follow 17.6 step 4: export the group's URLs, confirm each one is addressed and that the fix is live, and only then start "Validate fix".
4. **Pages report → "Not found (404)".** Check the examples. Expected: only junk URLs and nothing real (the favicon is fixed). No validation is needed for intended 404s.
5. **"Access forbidden (403)"** → note the two URLs and check them against the Vercel firewall log (9.2). **Validate fix** only once the cause is found and fixed, and the fix is live.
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

---

## 17. Follow-up audit (2026-12-11)

**Search Console now:** 187 indexed, 224 not indexed, across 10 reasons. Only the totals were available. No export, per-reason table or example URLs were provided, so every per-reason finding below still needs to be confirmed in Search Console.

### 17.1 What was rechecked

- **Production, live (12 requests, paced at one per second):** all six pages in German and English. Each answers 200 with no `X-Robots-Tag`, `index, follow`, a self-referencing canonical, one H1, three hreflang links (de, en, x-default), and its full text in the server HTML (144–2,256 words). `robots.txt` and `sitemap.xml` answer 200. The Vercel firewall challenge from the first audit has cleared.
- **Sitemap and hreflang:** every `<loc>` and every `hreflang` link uses the canonical trailing-slash form, and both match the canonical tags in the pages.
- **Service, course and local pages:**
  - The service page (`/leistungen/`, `/en/services/`) and the course page (`/ki-workshop/`, `/en/ai-workshop/`) are healthy and in the sitemap. Each is linked from every page through the navigation.
  - **The site has no local or city landing pages**, so there are no city-swap pages to flag.
- **Old URLs from the migration:** the 119 legacy redirect entries (117 distinct addresses, plus 2 alternative spellings of an encoded one) that sent old Framer posts to the blog or glossary *list* were re-examined against the posts' archived titles (Internet Archive snapshots).

### 17.2 Confirmed issue and fix

| Issue | Affected URL group | Examples | Files changed | Verification |
|---|---|---|---|---|
| Old posts redirected to a list page (soft 404 for Google), although many had a relevant successor | 59 old Framer posts (119 redirect entries) under `/blog/`, `/en/blog/`, `/wikipedia/` and `/en/wikipedia/` | `/blog/dental-seo-strategien/` went to `/blog/`. It is the same article as `/uncategorized/seo-fur-zahnarzte-der-ultimative-leitfaden-fur-dental-seo/` (identical title). | `src/content/wp/redirects.json`, `next.config.ts`, `src/proxy.ts` (new) | ✅ Local production build (17.3): 83 entries take one 308 hop to a relevant 200 page, and 36 answer 410 with `noindex`. |
| Unknown addresses in the old post folders were caught by a folder catch-all and sent to the blog or glossary list (soft 404) | Any `/blog/<x>/`, `/en/blog/<x>/` or `/en/wikipedia/<x>/` not in `redirects.json`, including typos and made-up slugs | `/blog/ki-strategie/` (typo of a removed post) went to `/blog/` | `src/content/wp/redirects.json`, `src/proxy.ts`, `next.config.ts` | ✅ Real 404 with `noindex` (17.3) |
| An unknown address in the live post folders answered **200** with a blank `noindex` error page the first time it was requested, and 404 only once that was cached | Any `/wikipedia/<x>/`, `/uncategorized/<x>/`, `/en/uncategorized/<x>/` that is not a post. Present before this branch; the catch-all hid it for `/en/wikipedia/<x>/`. | `/uncategorized/seo-fur-zahnarzte/` (a truncated live address) | `next.config.ts` | ✅ Real 404 on the first request (17.3) |

**How each old post was decided** (full list in 17.5):

| Basis | Posts (redirect entries) | Now | Flagged for review |
|---|---:|---|---:|
| Same article (identical title on the old and the new site) | 2 (4) | 308 to that article | 0 |
| A current post serves the same reader | 16 (33) | 308 to that post (1 retargeted in the review) | 2 |
| AI training for companies | 2 (4) | 308 to `/ki-workshop/` | 1 |
| Hiring an AI agency, consultant or expert | 21 (42) | 308 to `/leistungen/` | 12 |
| No suitable replacement | 18 (36) | **410 Gone** (5 added in the review) | (see 17.7) |

**How it works:**

- `redirects.json` stays the one list. A removed post has `gone: true` and no destination. A mapping that still needs a decision carries a `review` note with the reason, and a post removed in the review carries a `note`.
- `next.config.ts` turns every entry that is not gone into a permanent redirect.
- `src/proxy.ts` (Next.js 16 Proxy, formerly Middleware) answers the gone addresses with 410, `X-Robots-Tag: noindex` and a short page with links to the blog and the homepage. Its matcher covers only the old Framer folders, which hold no live page, plus the one removed glossary address.
- **There is no catch-all any more.** An old post address that is not in `redirects.json` gets the site's real 404, like any other unknown address.
- **Only real post addresses reach the post routes.** The rewrite to the post routes lists the slugs of the posts in `posts.json`, so a typo or made-up slug reaches no route and gets the real 404. Before, every slug reached the route, which answered 200 and only then called `notFound()`: with `cacheComponents`, a page cannot refuse unknown params up front.

> **Review note:** the mappings are editorial judgements. They are listed in full in 17.5 so the team can change any of them before merging. To change one, edit its `destination` in `redirects.json`, or set `gone: true` and remove `destination`. A gone address under `/wikipedia/` must also be added to the matcher in `src/proxy.ts`.

### 17.3 Verification (local production build of this branch)

Each check ran on a clean production build (`.next` removed first) of this branch and, for comparison, of commit `85d66d5`, each on a freshly started `next start`. Every URL was requested once, so no cached response hid a first-request answer.

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ No errors |
| `npm run lint` | ✅ No new findings (the same 2 pre-existing ones in untouched files) |
| `npm run build` | ✅ Succeeds; the Proxy is listed in the build output. The Next.js 16.4.4 security notice (12.6) stops the first build after a change; a second run completes. |
| All 469 entries in `redirects.json` | ✅ 433 take exactly one 308 hop to their stated destination, which answers 200 and is indexable. 36 answer 410 with `X-Robots-Tag: noindex` directly. 0 failures. |
| Compared with `85d66d5` (505 URLs: every source of both versions, plus 36 extra tests) | ✅ 28 outcomes changed, all intended: 2 retargeted, 11 now 410 (the 5 course posts in both languages, plus one slashless form), 15 now 404 (made-up slugs and typos). Nothing else changed. |
| Made-up slugs | ✅ 404 + `noindex` under `/blog/`, `/en/blog/`, `/wikipedia/`, `/en/wikipedia/`, `/uncategorized/` and `/blog/a/b/` |
| Typos of real old addresses | ✅ 404: `/blog/ki-strategie/`, `/blog/ki-schulung-fur-unternehmen/`, `/en/blog/dental-seo-strategie/`, `/blog/KI-Strategien/`, `/Blog/ki-strategien/`, `/wikipedia/alignment-ki-menschliche-wert/`, `/uncategorized/seo-fur-zahnarzte/` |
| Real old addresses in other forms | ✅ Slashless: 308 → 308 → destination, or 308 → 410. URL-encoded `%C3%BC` and query strings work too. Addresses with `(…)` work when the parentheses are sent as they are, as browsers and Googlebot do. `%28…%29` spellings answer 404, exactly as on `85d66d5`. |
| Sitemap | ✅ 155 URLs, the same set as `85d66d5`. All 200, canonical = itself, indexable, one H1, none is a redirect source. Every redirect destination is in the sitemap. |
| Canonicals of the destinations | ✅ `/leistungen/`, `/ki-workshop/`, `/en/services/`, `/en/ai-workshop/` and every post destination: canonical = itself |
| Internal links | ✅ 155 pages crawled, 155 distinct internal link targets, all 200 with no redirect |
| 656 archived URLs | ⚠️ **Not rerun.** The archive list from the first audit is not in the repository, and the Internet Archive was not reachable from this session. The 505 URLs above include every address in `redirects.json`. |
| Live behaviour of this branch | ⚠️ Not deployed. Check on the Vercel preview before merging. |

### 17.4 Search Console reasons that still need data

| Reason | What is needed |
|---|---|
| Crawled – currently not indexed | The URL list. Technically every sitemap page is sound, so this is content quality (9.1 and the content cleanup proposal). The old list-page redirects fixed here may also have been counted here as soft 404s. |
| Duplicate – Google chose different canonical | The URL list. The 3 duplicate pairs are fixed; the rest cannot be identified without it. |
| Not found (404) | The examples. Expected: junk only. Confirm none is a real old page. |
| Access forbidden (403), Other 4xx | The URLs, to check against the Vercel firewall log (9.2). |
| Excluded by noindex | The URLs. Expected: the 404 page and the `vercel.app` preview only. |
| Blocked by robots.txt, Alternate page with proper canonical, Discovered – currently not indexed | The URLs. Expected to be old or variant addresses. |
| Page with redirect | None needed. This is expected and shrinks over time. |

### 17.5 Old post addresses and their outcome

Each old address also has an `/en/` twin with the same outcome, except where only one exists. The archived titles are as recorded in commit `85d66d5`. **The archived article text was not compared** (see 17.7): each decision rests on the old title and slug against the full content of the current destination, and of every other current post and page.

| Old address | Archived title | Now | Decision | Evidence |
|---|---|---|---|---|
| `/blog/dental-seo-strategien/` | SEO für Zahnärzte: Der ultimative Leitfaden für Dental-SEO | `/uncategorized/seo-fur-zahnarzte-der-ultimative-leitfaden-fur-dental-seo/` | Keep | Identical title on the old and the current site. |
| `/blog/ki-lead-generierung-schnellster-weg/` | Lead-Generierung mit KI: Der schnellste Weg zu neuen Kunden | `/uncategorized/lead-generierung-mit-ki-der-schnellste-weg-zu-neuen-kunden/` | Keep | Identical title on the old and the current site. |
| `/blog/5-alltaegliche-geschaeftsaufgaben-mit-ki-automatisieren/` | 5 Alltägliche Geschäftsaufgaben, die Sie mit KI automatisieren können | `/uncategorized/ki-automatisierung-produktivitaet-und-effizienz-steigern/` | **Retarget** | The new target has a section "KI-gestützte Bereiche, die Sie heute automatisieren können" listing five everyday areas (leads, e-mail, onboarding, social media, service). The old target listed problems that automation solves, not tasks. |
| `/blog/ki-branding-automatisierung-für-kleine-unternehmen/` | KI-Branding & Automatisierung für kleine Unternehmen | `/uncategorized/ki-automatisierung-kleine-unternehmen-effizient-wachsen/` | Keep, **flagged** | The destination covers AI automation for small businesses and says nothing about branding: two of the title's three subjects match. Also covers the encoded spelling `f%C3%BCr`. |
| `/blog/ki-content-konstanz-geheimnis/` | Das Geheimnis für konstante Inhalte? KI übernimmt die Arbeit | `/uncategorized/ki-content-erstellung-effizienz-kreativitaet/` | Keep | The destination is about producing content with AI efficiently and names consistent brand voice as a benefit. |
| `/blog/ki-im-marketing-vs-traditionell-was-bringt-mehr-roi/` | KI im Marketing vs Traditionell – Was bringt mehr ROI? | `/uncategorized/ki-marketing-vs-traditionelles-marketing-2025/` | Keep | The destination is the same comparison, with a section on cost efficiency and a verdict. |
| `/blog/ki-im-marketing/` | KI im Marketing: Die Revolution der modernen Marketingstrategien | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | Keep | Both are general overviews of AI in marketing. The destination goes through eight ways AI changes it. |
| `/blog/ki-marketing-revolution/` | Entdecke die Zukunft des Marketings mit KI | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | Keep | General overview → general overview, same "future of marketing" angle. |
| `/blog/ki-marketing-strategie-richtig-planen/` | KI Marketing Strategie richtig planen | `/uncategorized/ki-marketingstrategie-die-funktioniert/` | Keep | The destination is a step-by-step plan: goals, KPIs, tools, integration. |
| `/blog/ki-marketing-zukunft-verstaendlich-machen/` | 10 überraschende Wege, wie KI Dein Marketing verändert | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | Keep | A list of ways AI changes marketing → the destination's numbered list of eight. |
| `/blog/kunstliche-intelligenz-marketing-die-zukunft-des-digitalen-marketings/` | Künstliche Intelligenz Marketing: Die Zukunft des digitalen Marketings | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | Keep | General overview → general overview, same "future of marketing" angle. |
| `/blog/kunstliche-intelligenz-marketing/` | Künstliche Intelligenz im Marketing: Die Zukunft der digitalen Werbung | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | Keep, **flagged** | The old title is about advertising; the destination mentions ads only in passing. `/uncategorized/ki-optimierung-werbekampagnen/` (AI-optimised ad campaigns) may fit better. |
| `/blog/maximierung-der-kraft-von-ki-strategien-im-modernen-marketing/` | Maximizing the power of AI strategies in modern marketing | `/uncategorized/ki-im-modernen-marketing-game-changer-fur-marken/` | Keep | Same subject in the same words: AI in modern marketing. |
| `/blog/mit-ki-die-zielgruppe-gezielt-ansprechen-und-gewinnen/` | Target and win your audience with AI | `/uncategorized/ki-marketing-kundenansprache/` | Keep | The destination covers segmentation, target groups and personalised addressing. |
| `/blog/revolutioniere-dein-marketing-mit-ki/` | Revolutioniere Dein Marketing mit KI – Die Zukunft beginnt jetzt! | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | Keep | General overview → general overview. |
| `/blog/warum-ki-der-gamechanger-fuer-deine-marketingstrategie/` | Warum KI der Gamechanger für Deine Marketingstrategie ist | `/uncategorized/ki-im-modernen-marketing-game-changer-fur-marken/` | Keep | The destination's core section is "Warum KI für Marken bahnbrechend ist". |
| `/en/blog/ki-content-creation-efficiency-creativity/` | AI content creation for maximum efficiency & creativity | `/uncategorized/ki-content-erstellung-effizienz-kreativitaet/` | Keep | The old title is the destination's title in English, and the slug is its translation word for word. Only the `/en/` address existed. |
| `/wikipedia/alignment-ki-menschliche-werte/` | (archive shows only the site title) | `/wikipedia/alignment-wie-ki-systeme-mit-menschlichen-werten-synchronisiert-werden/` | Keep | A glossary term. The old slug is the current slug shortened, the same pattern as the 190 slug redirects; the destination defines alignment. |
| `/blog/ki-consulting-beratung-fuer-unternehmen/` | KI Fortbildung: Die Zukunft der Weiterbildung mit Branded Genius | `/ki-workshop/` | Keep, **flagged** | The archived title is Branded Genius's own training offer, which /ki-workshop/ sells; the slug says consulting, which /leistungen/ sells. |
| `/blog/ki-fortbildung-die-beste-weiterbildung-fur-kunstliche-intelligenz/` | KI-Fortbildung: Die beste Weiterbildung für künstliche Intelligenz | **410 Gone** | **410** (was /ki-workshop/) | Someone looking for a course or further education for themselves. /ki-workshop/ only sells in-house workshops that companies book; no current page serves this reader. |
| `/blog/ki-kurse-ihr-einstieg-in-die-welt-der-kunstlichen-intelligenz/` | KI-Kurse: Ihr Einstieg in die Welt der Künstlichen Intelligenz | **410 Gone** | **410** (was /ki-workshop/) | Someone looking for a course or further education for themselves. /ki-workshop/ only sells in-house workshops that companies book; no current page serves this reader. |
| `/blog/ki-kurse-online-weiterbildung-in-kunstlicher-intelligenz/` | KI Kurse Online Weiterbildung in Künstlicher Intelligenz | **410 Gone** | **410** (was /ki-workshop/) | Someone looking for a course or further education for themselves. /ki-workshop/ only sells in-house workshops that companies book; no current page serves this reader. The workshop's online format is for company teams too. |
| `/blog/ki-schulung-fuer-unternehmen/` | KI Schulung für Unternehmen | `/ki-workshop/` | Keep | Same offer and audience: AI training for companies → "KI-Workshop für Unternehmen". |
| `/blog/steigern-sie-ihre-karrierechancen-mit-ki-weiterbildung/` | Steigern Sie Ihre Karrierechancen mit KI-Weiterbildung | **410 Gone** | **410** (was /ki-workshop/) | A personal career goal. The workshop page addresses employers booking a trainer for their team. |
| `/blog/top-ai-kurse-in-deutschland-erweitern-sie-ihre-fahigkeiten/` | Top AI-Kurse in Deutschland: Erweitern Sie Ihre Fähigkeiten | **410 Gone** | **410** (was /ki-workshop/) | A comparison of course providers in Germany. One provider's in-house workshop page does not answer it. |
| `/blog/ai-agency-wie-ki-agenturen-ihr-unternehmen-transformieren/` | AI Agency – Wie KI-Agenturen Ihr Unternehmen transformieren | `/leistungen/` | Keep, **flagged** | Editorial title (how AI agencies transform companies). /leistungen/ fits only if the post pitched hiring an agency. |
| `/blog/ki-agentur-deutschland-automatisierung/` | KI-Agenturen: Zukunft der Automatisierung | `/leistungen/` | Keep, **flagged** | Editorial title (the future of automation). /leistungen/ fits only if the post pitched hiring an agency. |
| `/blog/ki-agentur-erfolgreiche-ki-implementierung/` | KI Agentur: Ihre Lösung für erfolgreiche KI-Implementierung | `/leistungen/` | Keep | The title offers what /leistungen/ sells: an AI agency, consultant or expert for custom AI solutions and their implementation. |
| `/blog/ki-agentur-intelligente-digitale-strategien/` | KI-Agentur: Intelligente digitale Strategien | `/leistungen/` | Keep, **flagged** | Digital strategy is not a service /leistungen/ offers. |
| `/blog/ki-berater-ihr-partner-fur-mabgeschneiderte-ki-losunge/` | KI-Berater: Ihr Partner für maßgeschneiderte KI-Lösungen | `/leistungen/` | Keep | The title offers what /leistungen/ sells: an AI agency, consultant or expert for custom AI solutions and their implementation. |
| `/blog/ki-berater-kuenstliche-intelligenz/` | KI Berater: Ihr Experte für Künstliche Intelligenz | `/leistungen/` | Keep | The title offers what /leistungen/ sells: an AI agency, consultant or expert for custom AI solutions and their implementation. |
| `/blog/ki-beratung-unternehmen-transformieren/` | KI Beratung: Wie KI Ihr Unternehmen transformiert | `/leistungen/` | Keep, **flagged** | Editorial subtitle (how AI transforms a company). /leistungen/ fits only if the post pitched consulting. |
| `/blog/ki-beratungsdienste-fur-business-branded-genius/` | KI-Beratungsdienste für Business Branded Genius | `/leistungen/` | Keep | Branded Genius's own consulting services, which /leistungen/ sells. |
| `/blog/ki-experte-deutschland/` | KI--Experte Deutschland: Die Zukunft der Künstlichen Intelligenz für Unternehmen | `/leistungen/` | Keep, **flagged** | Editorial subtitle (the future of AI for companies). /leistungen/ fits only if the post pitched an expert. |
| `/blog/ki-experte-zukunft-gestalten/` | KI Experte: Wie ein Fachmann die Zukunft gestaltet | `/leistungen/` | Keep, **flagged** | Editorial title about what an AI expert does. Weakest of the service matches; 410 is the alternative. |
| `/blog/ki-experten-mabgeschneiderte-ki-losungen-fur-ihr-unternehmen/` | KI-Experten:Maßgeschneiderte KI-Lösungen für Ihr Unternehmen | `/leistungen/` | Keep | The title offers what /leistungen/ sells: an AI agency, consultant or expert for custom AI solutions and their implementation. |
| `/blog/ki-experten-unternehmen-revolutionieren/` | Wie KI Experten Unternehmen revolutionieren – Branded Genius | `/leistungen/` | Keep, **flagged** | Editorial title (how AI experts revolutionise companies). /leistungen/ fits only if the post pitched an expert. |
| `/blog/ki-fuer-unternehmen-marketing-transformation/` | KI für Unternehmen: Marketing-Transformation mit Branded Genius | `/leistungen/` | Keep, **flagged** | Marketing transformation; /leistungen/ offers marketing and sales automation only. |
| `/blog/ki-marketing-agentur-die-zukunft-des-digitalen-marketings/` | KI Marketing Agentur: Die Zukunft Des Digitalen Marketings | `/leistungen/` | Keep, **flagged** | A search for an AI marketing agency; /leistungen/ offers marketing and sales automation, not agency marketing work. |
| `/blog/ki-marketing-branded-genius-zukunft/` | KI-Marketing: So gewinnen Sie mit Branded Genius die Zukunft | `/leistungen/` | Keep, **flagged** | AI marketing with Branded Genius; /leistungen/ offers marketing and sales automation only. |
| `/blog/ki-spezialist-experte-ai/` | KI Spezialist: Der Experte für Künstliche Intelligenz | `/leistungen/` | Keep | The title offers what /leistungen/ sells: an AI agency, consultant or expert for custom AI solutions and their implementation. |
| `/blog/ki-strategie-beratung-mabgeschneiderte-ki-losungen/` | KI-Strategie-Beratung: Maßgeschneiderte KI-Lösungen | `/leistungen/` | Keep | The title offers what /leistungen/ sells: an AI agency, consultant or expert for custom AI solutions and their implementation. |
| `/blog/kuenstliche-intelligenz-agentur/` | Künstliche Intelligenz Agentur: Ihre Partner für KI-Lösungen | `/leistungen/` | Keep | The title offers what /leistungen/ sells: an AI agency, consultant or expert for custom AI solutions and their implementation. |
| `/blog/marketing-automation-branded-genius/` | Marketing Automation: Wie Branded Genius Ihr Unternehmen revolutioniert | `/leistungen/` | Keep | Branded Genius's marketing automation, a section of /leistungen/ ("KI-Marketing & Vertriebsautomatisierung"). |
| `/blog/maschinelles-lernen-beratung-automatisierte-marketingloesungen-ki-agentur-muenchen/` | Maschinelles Lernen Beratung: Ihr Weg zu automatisierten Marketinglösungen und KI-gestützter Datenanalyse | `/leistungen/` | Keep, **flagged** | A Munich page; Branded Genius is in Pforzheim. Consulting and marketing automation match, the location does not. |
| `/blog/wie-eine-ki-marketing-agentur-ihren-umsatz-steigert/` | Wie eine KI Marketing Agentur Ihren Umsatz steigert | `/leistungen/` | Keep, **flagged** | Editorial title about what marketing agencies achieve. 410 is the alternative. |
| `/blog/branding-fehler-vermeiden-tipps/` | Branding Fehler Erkennen und Vermeiden: Die Top 10 Tipps | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/ki-marketing-2025-intelligentes-branding/` | KI-Marketing 2025: Intelligentes Branding | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/ki-strategien/` | KI Strategien: Wie Unternehmen Künstliche Intelligenz effektiv nutzen | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/ki-und-beschaeftigung-wie-kuenstliche-intelligenz-arbeitsplaetze-veraendert/` | KI und Beschäftigung: Wie Künstliche Intelligenz Arbeitsplätze positiv und negativ verändert | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/kreativitaet-trifft-ki-neue-aera-des-marketings/` | Kreativität trifft KI: Die neue Ära des Marketings | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/magie-von-ki-im-branding/` | Die Magie von KI im Branding: Dein Schlüssel zum Erfolg! | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/marketing-automation-die-zukunft-des-digitalen-marketings/` | (archive unavailable) | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/marketing-automatisierung-mythen-wachstum/` | MARKETING-AUTOMATISIERUNG: MYTHEN ENTKRÄFTEN UND WACHSTUM FÖRDERN | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/verborgene-ki-tipps-die-deine-marke-auf-das-naechste-level-heben/` | Verborgene KI-Tipps, die Deine Marke auf das nächste Level heben | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/warum-jedes-unternehmen-2025-eine-ki-strategie-braucht/` | Warum jedes Unternehmen im Jahr 2025 eine KI-Strategie braucht! | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/warum-ki-im-marketing-ihr-unternehmen-voranbringt/` | Why your company needs AI in marketing today to stay ahead of the competition. | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/blog/warum-starke-marken-heute-wichtiger-denn-je-sind/` | Warum starke Marken heute wichtiger denn je sind | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |
| `/wikipedia/uberwachtes-lernen-die-basis-moderner-ki-anwendungen/` | (archive shows only the site title) | **410 Gone** | 410 (from 85d66d5) | Not part of this recheck. See 17.7 for the ones that may have a successor. |

### 17.6 After deployment: Search Console steps

Do these only after this branch is merged **and deployed**. Before that, Search Console tests the old behaviour.

1. **URL Inspection → Test live URL** on these, and check the result each should give:
   - `https://brandedgenius.de/blog/branding-fehler-vermeiden-tipps/`: 410, so "Not found (404)" / not indexable. Expected.
   - `https://brandedgenius.de/blog/dental-seo-strategien/`: redirect to the dentist SEO article.
   - `https://brandedgenius.de/blog/ki-schulung-fuer-unternehmen/`: redirect to `/ki-workshop/`.
   - `https://brandedgenius.de/uncategorized/seo-fur-zahnarzte/`: 404 (a typo of a live address; before this branch it answered 200).
   - `https://brandedgenius.de/leistungen/` and `https://brandedgenius.de/ki-workshop/`: indexable, canonical = itself.
2. **Sitemaps → resubmit `sitemap.xml`** (155 URLs).
3. **Request indexing** for the priority pages:
   - `https://brandedgenius.de/`
   - `https://brandedgenius.de/leistungen/`
   - `https://brandedgenius.de/ki-workshop/`
   - `https://brandedgenius.de/use-cases/`
   - `https://brandedgenius.de/uber-uns/`
   - `https://brandedgenius.de/kontakt/`
   - `https://brandedgenius.de/en/services/`
   - `https://brandedgenius.de/en/ai-workshop/`
   - `https://brandedgenius.de/uncategorized/seo-fur-zahnarzte-der-ultimative-leitfaden-fur-dental-seo/`
   - `https://brandedgenius.de/uncategorized/lead-generierung-mit-ki-der-schnellste-weg-zu-neuen-kunden/`
4. **"Duplicate, Google chose different canonical": do not start "Validate fix" yet.** Validation re-checks every URL in the group and fails if any of them is unchanged. First:
   1. Export the group's URLs (Pages report → the reason → Export).
   2. Match them against this branch (17.7 says how). Only the 6 retired duplicate addresses in 6.1 are known to be fixed. The group has 11 entries, and the others are unidentified.
   3. For each matched URL, use **URL Inspection → Test live URL** to confirm that the deployed site already gives the expected answer (a 308 to the kept post).
   4. Start "Validate fix" only once **every** URL in the group is addressed and live. Otherwise fix or explain the rest first.
5. **"Not found (404)": no validation.** The 404 and 410 answers are intended, and validating them achieves nothing. Check the examples instead. Expect junk addresses, the 18 removed posts (`/blog/…`, `/en/blog/…`) and, over the following weeks, typo and made-up addresses that used to redirect to a list or answer 200. A real old page in that list should be added to `redirects.json`.
6. **"Crawled – currently not indexed":** validate only after the content work in 9.1, and only for the URLs that changed.
7. **No action** for "Page with redirect". The 410 addresses will show under "Not found (404)" and drop out over the following weeks.
8. **Recheck in 2–4 weeks.** Indexing status stays *pending* until Search Console confirms it. Nothing in this report claims it has changed.

### 17.7 Review of the follow-up commit (`85d66d5`)

**What the review changed**

- **Mappings.** All 44 non-identical mappings were rechecked: 16 same-topic, 7 course and 21 service. 1 was retargeted to a closer article and 5 became 410. 25 stay and are kept as they were, and 15 stay but are flagged (17.5). The 2 identical-article redirects are unchanged.
- **Fallback.** The three folder catch-alls are removed. An unknown old post address now gets a real 404 instead of a 308 to `/blog/` or `/wikipedia/`. Every explicit mapping is unchanged.
- **Soft 404 in the post folders.** This existed before `85d66d5`: an unknown `/wikipedia/<x>/` or `/uncategorized/<x>/` answered 200 the first time, as described in 17.2. Fixed in `next.config.ts`.

**Limits of the evidence**

- **The archived article text was not compared.** `web.archive.org` is blocked by this session's network settings, so no snapshot could be read. Nothing in the repository holds the old Framer posts. The evidence for each decision is therefore the old title (as recorded in `85d66d5`, not re-fetched), the old slug, and the full content of the current destination and of all 141 current posts and the service and workshop pages.
- **What this means:** "Keep" says the destination serves the reader the old title promised. "Flagged" says it depends on what the old post actually said, for example whether an editorial-sounding post was in fact a pitch for the agency. Reading the snapshots of the 15 flagged posts settles each one.
- The 656 archived URLs from the first audit could not be rerun (17.3). Any archived old post address that only the catch-all covered now answers 404. The explicit list was built from that archive, so few or none are expected, but this is unconfirmed.

**Decisions that still need review**

1. **The 15 flagged mappings** (17.5). The weakest are `ki-experte-zukunft-gestalten` and `wie-eine-ki-marketing-agentur-ihren-umsatz-steigert`, where 410 is the alternative. Also `kunstliche-intelligenz-marketing`, where `/uncategorized/ki-optimierung-werbekampagnen/` may be the better target.
2. **The 5 course posts now answering 410.** The reasoning: `/ki-workshop/` sells only in-house workshops to companies, and no page serves a person looking for a course. If Branded Genius wants those searchers on the workshop page anyway, change them back.
3. **The 13 removals from `85d66d5` were not part of this recheck, but they are not consistent with the mappings kept:**
   - `warum-ki-im-marketing-ihr-unternehmen-voranbringt` ("Why your company needs AI in marketing today…") is the same kind of general overview as the five posts that redirect to `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/`.
   - `ki-marketing-2025-intelligentes-branding`, `magie-von-ki-im-branding` and `verborgene-ki-tipps-die-deine-marke-auf-das-naechste-level-heben` may have a successor in `/uncategorized/markenwahrnehmung-ki-marketing/` (brand perception and brand building with AI).
   - `kreativitaet-trifft-ki-neue-aera-des-marketings` may fit `/uncategorized/ki-content-erstellung-effizienz-kreativitaet/`.
4. **English addresses of the 9 glossary entries without an `/en/` mapping** (e.g. `/en/wikipedia/zielfunktion-objective-function-das-herzstuck-des-maschinellen-lernens/`) now answer 404, where the catch-all used to send them to the glossary list. The site does not link to them and the archive did not list them; add explicit mappings if Search Console shows any.

**Search Console exports**

None were available for this review. To match an export against this branch, take its URL column, request each URL against a local production build of the branch, and compare the answer with `redirects.json`. Report for each URL whether the branch addresses it, and how: redirected, 410, 404, or unchanged.
