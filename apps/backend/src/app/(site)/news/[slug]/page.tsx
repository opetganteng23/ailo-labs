import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { connectToDatabase } from "@/lib/mongodb";
import { categoriesOf } from "@/lib/teamCats";
import { News } from "@/models/News";
import { Article, brief } from "@/site/Article";
import { longDate } from "@/site/data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
type Doc = { title: string; summary: string; content: string; category: string; categories?: string[]; images?: string[]; publishedAt?: Date; createdAt?: Date; reactions?: Record<string, number> };

const load = cache(async (slug: string) => {
  await connectToDatabase();
  return News.findOne({ slug, status: "published" }).lean<Doc>();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await load((await params).slug);
  return item ? { title: item.title, description: brief(item.summary), openGraph: { title: item.title, images: item.images?.slice(0, 1) } } : {};
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await load(slug);
  if (!item) notFound();
  const tag = categoriesOf(item)[0] ?? "News";
  return (
    <Article
      kind="news"
      slug={slug}
      active="/news"
      title={item.title}
      summary={item.summary}
      image={item.images?.[0]}
      content={item.content}
      tag={{ label: tag, href: `/news?category=${encodeURIComponent(tag)}` }}
      meta={["CoE AILO", longDate(item.publishedAt ?? item.createdAt)]}
      reactions={item.reactions}
      back={{ label: "All news", href: "/news" }}
    />
  );
}
