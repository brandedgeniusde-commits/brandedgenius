import { notFound } from "next/navigation";
import { BlogRoute, blogPageMetadata } from "@/components/pages/wp/routes";
import { blogPage } from "@/content/supabase";

type Props = { params: Promise<{ page: string }> };

// brandedgenius.de/blog/seite/<n>/: the blog list's later pages (page 1 is /blog/ itself).
export async function generateStaticParams({ params }: { params: { lang: string } }) {
  const list = await blogPage(1);
  const pages = list.ok ? list.data.pages : 1;
  // At least one entry (Cache Components); a page that does not exist answers 404.
  return (params.lang === "de" || params.lang === "en") && pages > 1 ? Array.from({ length: pages - 1 }, (_, i) => ({ page: String(i + 2) })) : [{ page: "2" }];
}

// A page added after the build renders in full before anything is sent, so a page past the last is a real 404.
export const ensureStatic = "navigation";

const pageNumber = async (params: Props["params"]) => {
  const { page } = await params;
  return /^[1-9]\d*$/.test(page) && page !== "1" ? Number(page) : null;
};

export async function generateMetadata({ params }: Props) {
  const page = await pageNumber(params);
  return page ? blogPageMetadata(page) : {};
}

export default async function BlogListPage({ params }: Props) {
  const page = await pageNumber(params);
  if (!page) notFound();
  return <BlogRoute page={page} />;
}
