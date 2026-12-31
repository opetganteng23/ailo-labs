import Link from "next/link";

import { listResearchInterests } from "@/lib/researchInterests";
import { listTeamCategories } from "@/lib/teamCategoriesDb";

import { TeamForm } from "../TeamForm";

export const dynamic = "force-dynamic";

export default async function AdminTeamNewPage() {
  const interestSuggestions = await listResearchInterests();
  const categories = await listTeamCategories();
  return (
    <div>
      <div className="admin2-crumb">
        <Link href="/admin/team" style={{ color: "#5b6664", fontWeight: 500 }}>
          Team
        </Link>
        <span>/</span>
        <span style={{ color: "#15201f", fontWeight: 600 }}>Add member</span>
      </div>
      <TeamForm mode="create" categories={categories} interestSuggestions={interestSuggestions} />
    </div>
  );
}
