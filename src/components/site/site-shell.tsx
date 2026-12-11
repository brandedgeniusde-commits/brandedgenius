import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { CursorFx } from "@/components/system/cursor-fx";
import { RevealObserver } from "@/components/system/reveal-observer";
import { SmoothScroll } from "@/components/system/smooth-scroll";
import { V11Background } from "@/components/v11/background";
import { LocaleProvider } from "@/i18n/client";
import { getLocale } from "@/i18n/server";
import { Footer } from "@/components/v11/footer";
import "@/components/v11/v11.css";
import "@/components/system/motion-fx.css";

/*
  The site's one frame (2026-11-16: the client approved v11, which became the only version; every page now shares its
  ground). v11's fixed navy background with its sixteen thin lines, the floating header, the footer, the reveal
  observer and v1's smooth scrolling. A page passes only its sections; each page owns its own hero.
  2026-12-11: the background moves gently (background.tsx), a thin line at the top shows how far the page has been
  read, and on a desktop mouse the pointer carries a light ring (CursorFx). All of it rests with reduced motion.
*/
export async function SiteShell({ children }: { children: ReactNode }) {
  // Round 5 (DE/EN): the page's language, for every client component under it (useCopy, useLocale).
  const locale = await getLocale();
  return (
    <LocaleProvider locale={locale}>
    <div className="v11">
      <V11Background />
      <div aria-hidden className="scroll-progress" />
      <Header />
      <main id="main" className="overflow-x-clip">
        {children}
      </main>
      <Footer />
      <RevealObserver />
      <SmoothScroll />
      <CursorFx />
    </div>
    </LocaleProvider>
  );
}
