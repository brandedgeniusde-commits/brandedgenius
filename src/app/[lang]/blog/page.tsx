import { ListRoute, listMetadata } from "@/components/pages/wp/routes";

// brandedgenius.de/blog/: the blog articles, newest first: the client's from his WordPress site (2026-11-24) and the
// ones n8n publishes to Supabase (2026-12-11), 12 to a page (later pages: blog/seite/[page]).
export const generateMetadata = () => listMetadata("blog");

export default function BlogPage() {
  return <ListRoute list="blog" />;
}
