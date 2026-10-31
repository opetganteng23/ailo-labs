import { CategoryFilter } from "@/components/CategoryFilter";
import { categoriesOf } from "@/lib/teamCats";
import Link from "next/link";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { connectToDatabase } from "@/lib/mongodb";
import { cardSummaryOf, cardTitleOf, sortProjects } from "@/lib/projectCards";
import { Project } from "@/models/Project";
import { EmptyState } from "@/components/EmptyState";

export const dynamic = "force-dynamic";

type ProjectItem = {
  _id: string;
  categories?: string[];
  title: string;
  cardTitle?: string;
  cardSummary?: string;
  slug: string;
  description: string;
  status: "planned" | "ongoing" | "completed";
  images?: string[];
  publishedAt?: string;
  createdAt?: string;
};

const STATUS_LABEL: Record<string, string> = { planned: "Planned", ongoing: "Ongoing", completed: "Completed" };
const STATUS_CLASS: Record<string, string> = { planned: "status-planned", ongoing: "status-ongoing", completed: "status-completed" };

export default async function ProjectsListPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  await connectToDatabase();
  const items = sortProjects((await Project.find({ publishStatus: { $nin: ["review", "archived"] } }).lean()) as unknown as ProjectItem[]);

  const allCategories = Array.from(new Set(items.flatMap((i) => categoriesOf(i)))).sort((a, b) => a.localeCompare(b));
  const shown = category ? items.filter((i) => categoriesOf(i).includes(category)) : items;

  return (
    <>
      <SiteHeader />
      <main className="wrap page-head">
        <div className="sec-head">
          <div>
            <span className="kicker-sm">PROJECTS</span>
            <h1>Projects</h1>
          </div>
          <div className="sec-desc">
            <p>Applied builds carrying AILO&apos;s research into deployable systems.</p>
          </div>
        </div>

        {items.length === 0 && <EmptyState variant="public" title="No projects yet" message="Projects will appear here once they are published." actionHref="/" actionLabel="Back to homepage" />}

        <CategoryFilter basePath="/projects" categories={allCategories} active={category} />

        <div className="projects-grid">
          {shown.map((item, i) => (
            <Link key={item._id} href={`/projects/${item.slug}`} className="pcard">
              {item.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary uploaded image, no static optimization needed
                <img src={item.images[0]} alt="" className="pcard-thumb" style={{ objectFit: "cover", width: "100%" }} />
              ) : (
                <div className="pcard-thumb" />
              )}
              <div className="pcard-body">
                <div className="pcard-meta">
                  <span className="num">P{i + 1}</span>
                  <span className={`pstatus ${STATUS_CLASS[item.status]}`}>{STATUS_LABEL[item.status]}</span>
                </div>
                <h3 title={item.title}>{cardTitleOf(item)}</h3>
                <p>{cardSummaryOf(item)}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
