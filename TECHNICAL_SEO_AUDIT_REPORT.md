# Technical SEO Audit Report: brandedgenius.de

**Date:** 2026-12-10
**Branch:** `feature/technical-seo-indexing-fixes` (from `main` at `0ddd25b`)
**Fix commit:** `b5eaf50` (`fix: resolve technical SEO and Google indexing issues`)
**Follow-up:** 2026-12-11, section 17 (old posts redirected to the blog list: relevant successor or 410)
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
2. ~~**Proposal that needs approval: 113 "no successor" redirects.**~~ **Done in the follow-up, in a refined form (section 17).** Checking the archived titles showed that most of these posts *do* have a relevant successor. They now redirect there, and only the 26 addresses with none answer 410.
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
| Old posts redirected to a list page (soft 404 for Google), although most had a relevant successor | 59 old Framer posts (117 addresses) under `/blog/`, `/en/blog/`, `/wikipedia/` and `/en/wikipedia/` | `/blog/dental-seo-strategien/` went to `/blog/`. It is the same article as `/uncategorized/seo-fur-zahnarzte-der-ultimative-leitfaden-fur-dental-seo/` (identical title). | `src/content/wp/redirects.json`, `next.config.ts`, `src/proxy.ts` (new) | ✅ Local production build: 91 addresses now take one 308 hop to a relevant 200 page, and 26 answer 410 with `noindex`. All 656 archived URLs were re-tested: exactly these 117 outcomes changed and nothing else did. |

**How each old post was decided** (full list in 17.5):

| Basis | Posts (redirect entries: German, English and encoded spellings) | Now |
|---|---:|---|
| Same article (identical title on the old and the new site) | 2 (4) | 308 to that article |
| Same topic covered by a current post | 16 (33) | 308 to that post |
| AI course or training post | 7 (14) | 308 to `/ki-workshop/` |
| AI agency, consulting or expert service post | 21 (42) | 308 to `/leistungen/` |
| No relevant successor | 13 (26) | **410 Gone** |

**How it works:**

- `redirects.json` stays the one list. A removed post has `gone: true` and no destination.
- `next.config.ts` skips gone entries and the three folder catch-alls (`/blog/:slug/`, `/en/blog/:slug/`, `/en/wikipedia/:slug/`). Its redirects run before the proxy, so a catch-all there would have redirected the removed posts before the proxy ever saw them.
- `src/proxy.ts` (Next.js 16 Proxy, formerly Middleware) answers the gone addresses with 410, `X-Robots-Tag: noindex` and a short page with links to the blog and the homepage.
- It also applies the folder catch-alls exactly as before: any other unknown old post address still goes to its list.
- Its matcher covers only the old Framer folders, which hold no live page, plus the one removed glossary address. No live page runs through it.

> **Review note:** the "same topic", "course" and "service" mappings are editorial judgements based on titles. They are listed in full in 17.5 so the team can change any of them before merging. To change one, edit its `destination` in `redirects.json`, or set `gone: true` and remove `destination`. A gone address under `/wikipedia/` must also be added to the matcher in `src/proxy.ts`.

### 17.3 Verification (local production build of this branch)

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ No errors |
| `npm run lint` | ✅ No new findings (the same 2 pre-existing ones in untouched files) |
| `npm run build` | ✅ Succeeds; the Proxy is listed in the build output |
| Sitemap: 155 URLs | ✅ All 200, self-canonical, indexable, one H1 |
| Internal links | ✅ 155 pages crawled, 0 broken or redirecting links, 0 orphans |
| 656 archived URLs | ✅ Exactly 117 outcomes changed, all as intended. Now 491 end in 200, 139 in 404 (junk, unchanged) and 26 in 410. At most 2 redirects per URL, 0 temporary redirects. |
| Removed posts | ✅ 410 + `noindex`, German and English, slashless (308 → 410) and URL-encoded forms |
| Unknown old post addresses | ✅ Still 308 to `/blog/` or `/wikipedia/`, as before |
| Live pages | ✅ Unaffected (posts, glossary, blog list, homepage, workshop: 200) |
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

| Old address (and its `/en/` twin) | Archived title | Now | Basis |
|---|---|---|---|
| `/blog/dental-seo-strategien/` | SEO für Zahnärzte: Der ultimative Leitfaden für Dental-SEO | `/uncategorized/seo-fur-zahnarzte-der-ultimative-leitfaden-fur-dental-seo/` | same article |
| `/blog/ki-lead-generierung-schnellster-weg/` | Lead-Generierung mit KI: Der schnellste Weg zu neuen Kunden | `/uncategorized/lead-generierung-mit-ki-der-schnellste-weg-zu-neuen-kunden/` | same article |
| `/blog/5-alltaegliche-geschaeftsaufgaben-mit-ki-automatisieren/` | 5 Alltägliche Geschäftsaufgaben, die Sie mit KI automatisieren können | `/uncategorized/von-manuell-zu-magisch-arbeitsablaufe-mit-ki-automatisierung-transformieren/` | same topic |
| `/blog/ki-branding-automatisierung-für-kleine-unternehmen/` | KI-Branding & Automatisierung für kleine Unternehmen | `/uncategorized/ki-automatisierung-kleine-unternehmen-effizient-wachsen/` | same topic |
| `/blog/ki-content-konstanz-geheimnis/` | Das Geheimnis für konstante Inhalte? KI übernimmt die Arbeit | `/uncategorized/ki-content-erstellung-effizienz-kreativitaet/` | same topic |
| `/blog/ki-im-marketing-vs-traditionell-was-bringt-mehr-roi/` | KI im Marketing vs Traditionell – Was bringt mehr ROI? | `/uncategorized/ki-marketing-vs-traditionelles-marketing-2025/` | same topic |
| `/blog/ki-im-marketing/` | KI im Marketing: Die Revolution der modernen Marketingstrategien | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | same topic |
| `/blog/ki-marketing-revolution/` | Entdecke die Zukunft des Marketings mit KI | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | same topic |
| `/blog/ki-marketing-strategie-richtig-planen/` | KI Marketing Strategie richtig planen | `/uncategorized/ki-marketingstrategie-die-funktioniert/` | same topic |
| `/blog/ki-marketing-zukunft-verstaendlich-machen/` | 10 überraschende Wege, wie KI Dein Marketing verändert | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | same topic |
| `/blog/kunstliche-intelligenz-marketing-die-zukunft-des-digitalen-marketings/` | Künstliche Intelligenz Marketing: Die Zukunft des digitalen Marketings | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | same topic |
| `/blog/kunstliche-intelligenz-marketing/` | Künstliche Intelligenz im Marketing: Die Zukunft der digitalen Werbung | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | same topic |
| `/blog/maximierung-der-kraft-von-ki-strategien-im-modernen-marketing/` | Maximizing the power of AI strategies in modern marketing | `/uncategorized/ki-im-modernen-marketing-game-changer-fur-marken/` | same topic |
| `/blog/mit-ki-die-zielgruppe-gezielt-ansprechen-und-gewinnen/` | Target and win your audience with AI | `/uncategorized/ki-marketing-kundenansprache/` | same topic |
| `/blog/revolutioniere-dein-marketing-mit-ki/` | Revolutioniere Dein Marketing mit KI – Die Zukunft beginnt jetzt! | `/uncategorized/wie-ki-das-marketing-revolutioniert-die-zukunft-des-marketings-ist-digital/` | same topic |
| `/blog/warum-ki-der-gamechanger-fuer-deine-marketingstrategie/` | Warum KI der Gamechanger für Deine Marketingstrategie ist | `/uncategorized/ki-im-modernen-marketing-game-changer-fur-marken/` | same topic |
| `/en/blog/ki-content-creation-efficiency-creativity/` | AI content creation for maximum efficiency & creativity | `/uncategorized/ki-content-erstellung-effizienz-kreativitaet/` | same topic |
| `/wikipedia/alignment-ki-menschliche-werte/` | (archive shows only the site title) | `/wikipedia/alignment-wie-ki-systeme-mit-menschlichen-werten-synchronisiert-werden/` | same topic |
| `/blog/ki-consulting-beratung-fuer-unternehmen/` | KI Fortbildung: Die Zukunft der Weiterbildung mit Branded Genius | `/ki-workshop/` | course topic |
| `/blog/ki-fortbildung-die-beste-weiterbildung-fur-kunstliche-intelligenz/` | KI-Fortbildung: Die beste Weiterbildung für künstliche Intelligenz | `/ki-workshop/` | course topic |
| `/blog/ki-kurse-ihr-einstieg-in-die-welt-der-kunstlichen-intelligenz/` | KI-Kurse: Ihr Einstieg in die Welt der Künstlichen Intelligenz | `/ki-workshop/` | course topic |
| `/blog/ki-kurse-online-weiterbildung-in-kunstlicher-intelligenz/` | KI Kurse Online Weiterbildung in Künstlicher Intelligenz | `/ki-workshop/` | course topic |
| `/blog/ki-schulung-fuer-unternehmen/` | KI Schulung für Unternehmen | `/ki-workshop/` | course topic |
| `/blog/steigern-sie-ihre-karrierechancen-mit-ki-weiterbildung/` | Steigern Sie Ihre Karrierechancen mit KI-Weiterbildung | `/ki-workshop/` | course topic |
| `/blog/top-ai-kurse-in-deutschland-erweitern-sie-ihre-fahigkeiten/` | Top AI-Kurse in Deutschland: Erweitern Sie Ihre Fähigkeiten | `/ki-workshop/` | course topic |
| `/blog/ai-agency-wie-ki-agenturen-ihr-unternehmen-transformieren/` | AI Agency – Wie KI-Agenturen Ihr Unternehmen transformieren | `/leistungen/` | service topic |
| `/blog/ki-agentur-deutschland-automatisierung/` | KI-Agenturen: Zukunft der Automatisierung | `/leistungen/` | service topic |
| `/blog/ki-agentur-erfolgreiche-ki-implementierung/` | KI Agentur: Ihre Lösung für erfolgreiche KI-Implementierung | `/leistungen/` | service topic |
| `/blog/ki-agentur-intelligente-digitale-strategien/` | KI-Agentur: Intelligente digitale Strategien | `/leistungen/` | service topic |
| `/blog/ki-berater-ihr-partner-fur-mabgeschneiderte-ki-losunge/` | KI-Berater: Ihr Partner für maßgeschneiderte KI-Lösungen | `/leistungen/` | service topic |
| `/blog/ki-berater-kuenstliche-intelligenz/` | KI Berater: Ihr Experte für Künstliche Intelligenz | `/leistungen/` | service topic |
| `/blog/ki-beratung-unternehmen-transformieren/` | KI Beratung: Wie KI Ihr Unternehmen transformiert | `/leistungen/` | service topic |
| `/blog/ki-beratungsdienste-fur-business-branded-genius/` | KI-Beratungsdienste für Business Branded Genius | `/leistungen/` | service topic |
| `/blog/ki-experte-deutschland/` | KI--Experte Deutschland: Die Zukunft der Künstlichen Intelligenz für Unternehmen | `/leistungen/` | service topic |
| `/blog/ki-experte-zukunft-gestalten/` | KI Experte: Wie ein Fachmann die Zukunft gestaltet | `/leistungen/` | service topic |
| `/blog/ki-experten-mabgeschneiderte-ki-losungen-fur-ihr-unternehmen/` | KI-Experten:Maßgeschneiderte KI-Lösungen für Ihr Unternehmen | `/leistungen/` | service topic |
| `/blog/ki-experten-unternehmen-revolutionieren/` | Wie KI Experten Unternehmen revolutionieren – Branded Genius | `/leistungen/` | service topic |
| `/blog/ki-fuer-unternehmen-marketing-transformation/` | KI für Unternehmen: Marketing-Transformation mit Branded Genius | `/leistungen/` | service topic |
| `/blog/ki-marketing-agentur-die-zukunft-des-digitalen-marketings/` | KI Marketing Agentur: Die Zukunft Des Digitalen Marketings | `/leistungen/` | service topic |
| `/blog/ki-marketing-branded-genius-zukunft/` | KI-Marketing: So gewinnen Sie mit Branded Genius die Zukunft | `/leistungen/` | service topic |
| `/blog/ki-spezialist-experte-ai/` | KI Spezialist: Der Experte für Künstliche Intelligenz | `/leistungen/` | service topic |
| `/blog/ki-strategie-beratung-mabgeschneiderte-ki-losungen/` | KI-Strategie-Beratung: Maßgeschneiderte KI-Lösungen | `/leistungen/` | service topic |
| `/blog/kuenstliche-intelligenz-agentur/` | Künstliche Intelligenz Agentur: Ihre Partner für KI-Lösungen | `/leistungen/` | service topic |
| `/blog/marketing-automation-branded-genius/` | Marketing Automation: Wie Branded Genius Ihr Unternehmen revolutioniert | `/leistungen/` | service topic |
| `/blog/maschinelles-lernen-beratung-automatisierte-marketingloesungen-ki-agentur-muenchen/` | Maschinelles Lernen Beratung: Ihr Weg zu automatisierten Marketinglösungen und KI-gestützter Datenanalyse | `/leistungen/` | service topic |
| `/blog/wie-eine-ki-marketing-agentur-ihren-umsatz-steigert/` | Wie eine KI Marketing Agentur Ihren Umsatz steigert | `/leistungen/` | service topic |
| `/blog/branding-fehler-vermeiden-tipps/` | Branding Fehler Erkennen und Vermeiden: Die Top 10 Tipps | **410 Gone** | removed |
| `/blog/ki-marketing-2025-intelligentes-branding/` | KI-Marketing 2025: Intelligentes Branding | **410 Gone** | removed |
| `/blog/ki-strategien/` | KI Strategien: Wie Unternehmen Künstliche Intelligenz effektiv nutzen | **410 Gone** | removed |
| `/blog/ki-und-beschaeftigung-wie-kuenstliche-intelligenz-arbeitsplaetze-veraendert/` | KI und Beschäftigung: Wie Künstliche Intelligenz Arbeitsplätze positiv und negativ verändert | **410 Gone** | removed |
| `/blog/kreativitaet-trifft-ki-neue-aera-des-marketings/` | Kreativität trifft KI: Die neue Ära des Marketings | **410 Gone** | removed |
| `/blog/magie-von-ki-im-branding/` | Die Magie von KI im Branding: Dein Schlüssel zum Erfolg! | **410 Gone** | removed |
| `/blog/marketing-automation-die-zukunft-des-digitalen-marketings/` | (archive unavailable) | **410 Gone** | removed |
| `/blog/marketing-automatisierung-mythen-wachstum/` | MARKETING-AUTOMATISIERUNG: MYTHEN ENTKRÄFTEN UND WACHSTUM FÖRDERN | **410 Gone** | removed |
| `/blog/verborgene-ki-tipps-die-deine-marke-auf-das-naechste-level-heben/` | Verborgene KI-Tipps, die Deine Marke auf das nächste Level heben | **410 Gone** | removed |
| `/blog/warum-jedes-unternehmen-2025-eine-ki-strategie-braucht/` | Warum jedes Unternehmen im Jahr 2025 eine KI-Strategie braucht! | **410 Gone** | removed |
| `/blog/warum-ki-im-marketing-ihr-unternehmen-voranbringt/` | Why your company needs AI in marketing today to stay ahead of the competition. | **410 Gone** | removed |
| `/blog/warum-starke-marken-heute-wichtiger-denn-je-sind/` | Warum starke Marken heute wichtiger denn je sind | **410 Gone** | removed |
| `/wikipedia/uberwachtes-lernen-die-basis-moderner-ki-anwendungen/` | (archive shows only the site title) | **410 Gone** | removed |

### 17.6 After deployment: Search Console steps

1. **URL Inspection → Test live URL** on these, and check the result each should give:
   - `https://brandedgenius.de/blog/branding-fehler-vermeiden-tipps/`: 410, so "Not found (404)" / not indexable. Expected.
   - `https://brandedgenius.de/blog/dental-seo-strategien/`: redirect to the dentist SEO article.
   - `https://brandedgenius.de/blog/ki-kurse-online-weiterbildung-in-kunstlicher-intelligenz/`: redirect to `/ki-workshop/`.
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
4. **Pages report → Validate fix** on these groups:
   - "Duplicate, Google chose different canonical"
   - "Not found (404)", after checking its examples
   - "Crawled – currently not indexed", only after the content work is done
5. **No action** for "Page with redirect". The 410 addresses will show under "Not found (404)" and drop out over the following weeks.
6. **Recheck in 2–4 weeks.** Indexing status stays *pending* until Search Console confirms it. Nothing in this report claims it has changed.
