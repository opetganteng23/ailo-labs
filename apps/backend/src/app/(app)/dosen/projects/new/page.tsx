import Link from "next/link";

import { getSession } from "@/lib/auth";
import { isHtmlTrusted } from "@/lib/htmlTrust";

import { ProjectForm } from "../../../admin/projects/ProjectForm";
import { createDosenProjectAction, updateDosenProjectAction } from "../../actions";

export default async function DosenProjectNewPage() {
  const htmlAllowed = await isHtmlTrusted((await getSession())?.sub);
  return (
    <div>
      <div className="admin2-crumb">
        <Link href="/dosen/projects" style={{ color: "#5b6664", fontWeight: 500 }}>
          My projects
        </Link>
        <span>/</span>
        <span style={{ color: "#15201f", fontWeight: 600 }}>New project</span>
      </div>
      <ProjectForm mode="create" createAction={createDosenProjectAction} updateAction={updateDosenProjectAction} forReview htmlAllowed={htmlAllowed} />
    </div>
  );
}
