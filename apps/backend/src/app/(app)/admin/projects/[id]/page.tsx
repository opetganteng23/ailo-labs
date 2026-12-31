import Link from "next/link";
import { notFound } from "next/navigation";

import { connectToDatabase } from "@/lib/mongodb";
import { Project } from "@/models/Project";
import { hasDesignedProject } from "@/site/curated";

import { ProjectForm } from "../ProjectForm";

export const dynamic = "force-dynamic";

export default async function AdminProjectEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectToDatabase();
  const item = await Project.findById(id).lean<{
    categories?: string[];
    teamMembers?: unknown[];
    _id: string;
    slug: string;
    title: string;
    description: string;
    cardTitle?: string;
    cardSummary?: string;
    editorLayout?: boolean;
    content: string;
    status: string;
    images?: string[];
    publishedAt?: Date;
    publishedAtManual?: boolean;
  }>();
  if (!item) notFound();

  return (
    <div>
      <div className="admin2-crumb">
        <Link href="/admin/projects" style={{ color: "#5b6664", fontWeight: 500 }}>
          Projects
        </Link>
        <span>/</span>
        <span style={{ color: "#15201f", fontWeight: 600 }}>{item.title}</span>
      </div>
      <ProjectForm
        mode="edit"
        initial={{
          _id: String(item._id),
          title: item.title,
          categories: item.categories,
          teamMembers: (item.teamMembers ?? []).map(String),
          description: item.description,
          cardTitle: item.cardTitle,
          cardSummary: item.cardSummary,
          editorLayout: hasDesignedProject(item.slug) ? Boolean(item.editorLayout) : undefined,
          content: item.content,
          status: item.status,
          image: item.images?.[0],
          publishedAt: item.publishedAt ? item.publishedAt.toISOString() : undefined,
          publishedAtManual: item.publishedAtManual,
        }}
      />
    </div>
  );
}
