import Link from "next/link";

import { getSession } from "@/lib/auth";
import { isHtmlTrusted } from "@/lib/htmlTrust";

import { ResearchForm } from "../../../admin/research/ResearchForm";
import { createDosenResearchAction, updateDosenResearchAction } from "../../actions";

export default async function DosenResearchNewPage() {
  const htmlAllowed = await isHtmlTrusted((await getSession())?.sub);
  return (
    <div>
      <div className="admin2-crumb">
        <Link href="/dosen/research" style={{ color: "#5b6664", fontWeight: 500 }}>
          My research
        </Link>
        <span>/</span>
        <span style={{ color: "#15201f", fontWeight: 600 }}>New research</span>
      </div>
      <ResearchForm mode="create" createAction={createDosenResearchAction} updateAction={updateDosenResearchAction} forReview htmlAllowed={htmlAllowed} />
    </div>
  );
}
