import { ListRoute, listMetadata } from "@/components/pages/wp/routes";

// brandedgenius.de/blog/: the articles n8n publishes to Supabase, newest first, 12 to a page (later pages:
// blog/seite/[page]). 2026-12-11: the WordPress articles left the list; their pages stay at their addresses.
export const generateMetadata = () => listMetadata("blog");

export default function BlogPage() {
  return <ListRoute list="blog" />;
}
