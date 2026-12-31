import { getProjectFacts, getProjects } from "@/site/data";
import { projectsHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Projects", description: "Applied builds carrying AILO's research into deployable systems." };

export default async function ProjectsPage() {
  const [PROJECTS, PROJECT] = await Promise.all([getProjects(), getProjectFacts()]);
  return (
    <Shell active="/projects" css={["base/inner", "base/halves", "base/forms"]} js={["pages/content"]} data={{ PROJECTS, PROJECT }} links={PROJECTS.map((p) => [p.name, `/projects/${p.slug}`])}>
      <Markup html={projectsHtml} />
    </Shell>
  );
}
