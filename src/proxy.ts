import { NextResponse, type NextRequest } from "next/server";
import REDIRECTS from "./content/wp/redirects.json";

/*
  Technical SEO (2026-12-11): the earlier Framer site's posts that have no successor here.

  They used to redirect to the blog or glossary list. A post redirected to a list is not a replacement, and Google
  treats it as a soft 404: it keeps crawling the old address and counts it against the site. Each such address is
  now answered with 410 Gone, which tells Google the post was removed on purpose and drops it from the index. An old
  post with a page here that serves the same reader redirects there instead, through next.config.ts.

  The one list stays src/content/wp/redirects.json: a removed post has `gone: true` and no destination. The redirects
  in next.config.ts run before this proxy, so an address that reaches it has no successor.

  Review of the follow-up: the folder catch-alls (/blog/:slug/, /en/blog/:slug/ and /en/wikipedia/:slug/ to their list)
  are gone. Sending an address nobody knows to a list page is the same soft 404, and it also caught made-up and
  mistyped addresses. Any old post address that is not in redirects.json now gets the site's real 404.
*/

type Entry = { source: string; destination?: string; why?: string; gone?: boolean };
const ENTRIES = REDIRECTS as Entry[];

const decode = (path: string) => {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
};
const GONE = new Set(ENTRIES.filter((r) => r.gone).map((r) => decode(r.source)));

const GONE_PAGE = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Dieser Beitrag wurde entfernt | Branded Genius</title></head><body style="margin:0;background:#05112c;color:#f1f1ee;font-family:system-ui,-apple-system,'Segoe UI',sans-serif"><main style="max-width:640px;margin:0 auto;min-height:100svh;display:flex;flex-direction:column;justify-content:center;padding:96px 24px;box-sizing:border-box"><p style="margin:0;font-size:15px;color:#69bff8">410</p><h1 style="margin:16px 0 0;font-size:40px;line-height:1.15;font-weight:500;letter-spacing:-0.02em">Dieser Beitrag wurde entfernt.</h1><p lang="en" style="margin:12px 0 0;font-size:17px;line-height:1.6;color:rgba(255,255,255,.65)">This article has been removed.</p><p style="margin:40px 0 0;display:flex;flex-wrap:wrap;gap:12px"><a href="/blog/" style="display:inline-flex;align-items:center;height:48px;padding:0 24px;border-radius:12px;background:#ecebe6;color:#141414;font-size:15px;font-weight:500;text-decoration:none">Zum Blog</a><a href="/" style="display:inline-flex;align-items:center;height:48px;padding:0 24px;border-radius:12px;border:1px solid rgba(255,255,255,.15);color:#fff;font-size:15px;font-weight:500;text-decoration:none">Zur Startseite</a></p></main></body></html>`;

export function proxy(request: NextRequest) {
  const path = decode(request.nextUrl.pathname);
  if (GONE.has(path)) {
    return new NextResponse(GONE_PAGE, {
      status: 410,
      headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "public, max-age=3600" },
    });
  }
  return NextResponse.next();
}

// The old Framer folders and the one removed glossary address. Since 2026-12-11 /blog/<slug>/ is also where the
// Supabase articles live: an address that is not in the gone list passes straight through. Keep in step with the gone
// entries in redirects.json.
export const config = {
  matcher: ["/blog/:slug+", "/en/blog/:slug+", "/en/wikipedia/:slug+", "/wikipedia/uberwachtes-lernen-die-basis-moderner-ki-anwendungen/"],
};
