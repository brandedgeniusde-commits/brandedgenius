import type { ProjectSlug } from "@/content/pages/use-cases";

/*
  2026-12-11: each project's picture, at /media/cases/<slug>.webp (2000 × 1342, 3:2). They are illustrative photos of
  the project's field (an LED wall at an event, a wrapping workshop, ...), not pictures of the client's own work; the
  case view captions them "Symbolbild" (UC_CASE.illustration). Replace a file with a real screenshot or photo of the
  project under the same name, at 3:2, and nothing else needs to change.
*/
export const CASE_IMAGE = { width: 2000, height: 1342 } as const;
export const caseImage = (slug: ProjectSlug) => `/media/cases/${slug}.webp`;
