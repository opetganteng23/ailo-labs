import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { connectToDatabase } from "@/lib/mongodb";
import { categoriesOf } from "@/lib/teamCats";
import { Research } from "@/models/Research";
import { Article, brief } from "@/site/Article";
import { getTeam, longDate } from "@/site/data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
type Doc = { title: string; description: string; content: string; categories?: string[]; image?: string; publishedAt?: Date; createdAt?: Date; reactions?: Record<string, number>; relatedTeamMembers?: unknown[] };

const load = cache(async (slug: string) => {
  await connectToDatabase();
  return Research.findOne({ slug, status: "published" }).lean<Doc>();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await load((await params).slug);
  return item ? { title: item.title, description: brief(item.description), openGraph: { title: item.title, images: item.image ? [item.image] : undefined } } : {};
}

export default async function ResearchDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await load(slug);
  if (!item) notFound();
  const members = new Set((item.relatedTeamMembers ?? []).map(String));
  const { docs } = await getTeam();
  return (
    <Article
      kind="research"
      slug={slug}
      active="/research"
      title={item.title}
      summary={item.description}
      image={item.image}
      content={item.content}
      tag={{ label: categoriesOf(item)[0] ?? "Research", href: `/research?area=${encodeURIComponent(slug)}` }}
      meta={[longDate(item.publishedAt ?? item.createdAt)]}
      reactions={item.reactions}
      people={docs.filter((t) => members.has(String(t._id))).map((t) => t.slug)}
      back={{ label: "Research areas", href: "/research" }}
    />
  );
}
