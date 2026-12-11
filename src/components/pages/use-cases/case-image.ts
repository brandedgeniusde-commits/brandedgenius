import type { ProjectSlug } from "@/content/pages/use-cases";

/*
  2026-12-11: each project's picture, at /media/cases/<slug>.webp (960 × 640, 3:2). They are real stock photos of the
  project's field (a concert with LED screens, a car in a wrap booth, ...), all CC0 from StockSnap and rawpixel (sources
  in public/media/cases/SOURCES.md), not pictures of the client's own work; the case view captions them "Symbolbild"
  (UC_CASE.illustration). Replace a file with a real screenshot or photo of the project under the same name, at 3:2, and
  update CASE_IMAGE if the size changes.
*/
export const CASE_IMAGE = { width: 960, height: 640 } as const;
export const caseImage = (slug: ProjectSlug) => `/media/cases/${slug}.webp`;
