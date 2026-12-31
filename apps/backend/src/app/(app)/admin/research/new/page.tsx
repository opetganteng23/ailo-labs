import Link from "next/link";

import { ResearchForm } from "../ResearchForm";

export default function AdminResearchNewPage() {
  return (
    <div>
      <div className="admin2-crumb">
        <Link href="/admin/research" style={{ color: "#5b6664", fontWeight: 500 }}>
          Research
        </Link>
        <span>/</span>
        <span style={{ color: "#15201f", fontWeight: 600 }}>New research</span>
      </div>
      <ResearchForm mode="create" />
    </div>
  );
}
