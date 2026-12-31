import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { connectToDatabase } from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { Article, brief } from "@/site/Article";
import { designedProject } from "@/site/curated";
import notam from "@/site/curated/notam.json";
import { getProjects, getTeam, longDate, statusLabel } from "@/site/data";
import { projectHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
type Doc = { title: string; description: string; content: string; status: string; editorLayout?: boolean; images?: string[]; teamMembers?: unknown[]; publishedAt?: Date; createdAt?: Date; reactions?: Record<string, number> };

const load = cache(async (slug: string) => {
  await connectToDatabase();
  return Project.findOne({ slug, publishStatus: { $nin: ["review", "archived"] } }).lean<Doc>();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await load(slug);
  if (!item) return {};
  const designed = designedProject({ slug, editorLayout: item.editorLayout });
  return { title: designed?.title ?? item.title, description: brief(designed?.lede ?? item.description), openGraph: { title: item.title, images: item.images?.slice(0, 1) } };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await load(slug);
  if (!item) notFound();
  const { docs, rows: TEAM } = await getTeam();

  const designed = designedProject({ slug, editorLayout: item.editorLayout });
  if (designed) {
    const PROJECTS = (await getProjects()).filter((p) => p.slug === slug);
    return (
      <Shell active="/projects" css={["base/inner", "base/halves", "base/forms"]} js={["pages/content"]} data={{ CURRENT: slug, PROJECTS, PROJECT: { [slug]: designed }, TEAM, ...(designed.demo ? notam : {}) }}>
        <Markup html={projectHtml} />
      </Shell>
    );
  }

  const members = new Set((item.teamMembers ?? []).map(String));
  return (
    <Article
      kind="project"
      slug={slug}
      active="/projects"
      title={item.title}
      summary={item.description}
      image={item.images?.[0]}
      content={item.content}
      tag={{ label: statusLabel(item.status), href: "/projects" }}
      meta={[longDate(item.publishedAt ?? item.createdAt)]}
      reactions={item.reactions}
      people={docs.filter((t) => members.has(String(t._id))).map((t) => t.slug)}
      back={{ label: "All projects", href: "/projects" }}
    />
  );
}
