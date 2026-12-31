import { categoriesOf } from "@/lib/teamCats";
import Link from "next/link";

import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { thumb } from "@/lib/thumb";
import { connectToDatabase } from "@/lib/mongodb";
import { listTeamCategories } from "@/lib/teamCategoriesDb";
import { Team } from "@/models/Team";

import { deleteTeamAction } from "./actions";

export const dynamic = "force-dynamic";

type TeamItem = {
  _id: string;
  name: string;
  position: string;
  category?: string;
  categories?: string[];
  photo?: string;
  profiles?: Record<string, string | undefined>;
  isActive?: boolean;
  pendingSince?: Date;
  member?: string;
};

export default async function AdminTeamPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  await connectToDatabase();
  const categories = await listTeamCategories();
  const allItems = (await Team.find().sort({ category: 1, displayOrder: 1, name: 1 }).lean()) as unknown as TeamItem[];
  const items = category ? allItems.filter((i) => categoriesOf(i).includes(category)) : allItems;

  const counts: Record<string, number> = { All: allItems.length };
  for (const cat of categories) {
    counts[cat] = allItems.filter((i) => categoriesOf(i).includes(cat)).length;
  }

  return (
    <div>
      <div className="admin2-header">
        <div>
          <h1>Team</h1>
          <p>Lecturers, researchers, student researchers, alumni and advisors shown on the public site.</p>
        </div>
        <div className="admin2-actions">
          <Link href="/admin/team/categories" className="admin2-btn outline">
            Manage categories
          </Link>
          <Link href="/admin/team/new" className="admin2-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add member
          </Link>
        </div>
        <div className="admin2-stage-tools">
      <div className="admin2-tabs">
        <Link href="/admin/team" className={`admin2-tab${category ? "" : " active"}`}>
          All <span className="count">{counts.All}</span>
        </Link>
        {categories.map((cat) => (
          <Link key={cat} href={`/admin/team?category=${encodeURIComponent(cat)}`} className={`admin2-tab${category === cat ? " active" : ""}`}>
            {cat} <span className="count">{counts[cat]}</span>
          </Link>
        ))}
      </div>
        </div>
      </div>


      <div className="gal gal-team">
        {items.map((item) => {
          return (
            <article key={item._id} className="tm">
              <div className="tm-who">
                {item.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- arbitrary uploaded image, no static optimization needed
                  <img src={thumb(item.photo, 384)} alt="" loading="lazy" />
                ) : (
                  <div className="tm-none">
                    {item.name
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </div>
                )}
                <div>
                  <Link href={`/admin/team/${item._id}`} className="tm-name">
                    {item.name}
                  </Link>
                  <span>{item.position}</span>
                </div>
              </div>
              <div className="tm-tags">
                {item.pendingSince && (
                  <span className="admin2-pill review" style={{ fontSize: 12 }}>
                    <span className="dot" />
                    Changes to review
                  </span>
                )}
                {item.isActive === false && (
                  <span className="admin2-pill draft" style={{ fontSize: 12 }}>
                    <span className="dot" />
                    Hidden
                  </span>
                )}
                {item.member && <span className="msg-source" style={{ fontSize: 11 }}>From Member</span>}
              </div>
              <div className="tm-act">
                <Link href={`/admin/team/${item._id}`} className={item.pendingSince ? "admin2-btn" : "admin2-btn outline"} style={{ height: 38, fontSize: 13 }}>
                  {item.pendingSince ? "Review changes" : "Edit"}
                </Link>
                <form action={deleteTeamAction} style={{ marginLeft: "auto" }}>
                  <input type="hidden" name="id" value={item._id} />
                  <ConfirmSubmit title="Delete this team member?" message="Their profile will be removed from the public team page." confirmLabel="Delete" ariaLabel="Delete member" className="admin2-btn ghost" style={{ padding: 0, width: 38, height: 38, justifyContent: "center", color: "#9d1b1b" }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6z" />
                    </svg>
                  </ConfirmSubmit>
                </form>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
