import type { ProjectSlug } from "@/content/pages/use-cases";

/*
  2026-12-11: each project's picture, at /media/cases/<slug>.webp (960 × 640, 3:2). They are real stock photos of the
  project's field (a concert with LED screens, a car in a wrap booth, ...), all CC0 from StockSnap and rawpixel (sources
  in public/media/cases/SOURCES.md), not pictures of the client's own work; the case view captions them "Symbolbild"
  (UC_CASE.illustration). Replace a file with a real screenshot or photo of the project under the same name, at 3:2, and
  update CASE_IMAGE if the size changes.
  2026-12-16 (client: the stock photos looked unprofessional): replaced by cinematic illustrative photos made for each
  project's field (GPT Image 2), 1440 × 960; still captioned "Symbolbild". The stock photos are kept outside the app in
  _backup-3d-icons/old-case-photos.
*/
export const CASE_IMAGE = { width: 2496, height: 1664 } as const;
// "-v2" (2026-12-16): a new name for the new photos, so no image cache serves the old ones.
export const caseImage = (slug: ProjectSlug) => `/media/cases/${slug}-v4.webp`;
