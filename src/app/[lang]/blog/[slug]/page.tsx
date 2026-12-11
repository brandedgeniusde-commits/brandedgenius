import { BlogPostRoute, blogPostMetadata, blogPostParams } from "@/components/pages/wp/routes";

type Props = { params: Promise<{ slug: string }> };

// brandedgenius.de/blog/<slug>/: one article from Supabase (blog_posts), the blog's only source (2026-12-11).
export function generateStaticParams({ params }: { params: { lang: string } }) {
  return blogPostParams(params.lang);
}

// An article published after the build renders on its first visit, in full before anything is sent, so an address
// that is no article gets a real 404 (not a 200 with a noindex page).
export const ensureStatic = "navigation";

export const generateMetadata = ({ params }: Props) => blogPostMetadata(params);

export default function BlogPostPage({ params }: Props) {
  return <BlogPostRoute params={params} />;
}
