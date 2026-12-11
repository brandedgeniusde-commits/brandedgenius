import { PostRoute, postMetadata, postParams } from "@/components/pages/wp/routes";

type Props = { params: Promise<{ slug: string }> };

// brandedgenius.de/uncategorized/<slug>/: one of the client's blog articles, at its old address (2026-11-24), or one of
// the articles n8n publishes to Supabase (2026-12-11), at the same address pattern.
export function generateStaticParams({ params }: { params: { lang: string } }) {
  return postParams("uncategorized", params.lang);
}

// An article published after the build renders on its first visit, in full before anything is sent, so an address
// that is no article gets a real 404 (not a 200 with a noindex page).
export const ensureStatic = "navigation";

export const generateMetadata = ({ params }: Props) => postMetadata("uncategorized", params);

export default function BlogPostPage({ params }: Props) {
  return <PostRoute cat="uncategorized" params={params} />;
}
