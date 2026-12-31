import { getTeamPage } from "@/site/data";
import { teamHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "People behind AILO", description: "Faculty, researchers, and students across AILO's research tracks at Telkom University." };

export default async function TeamPage() {
  const data = await getTeamPage();
  return (
    <Shell active="/team" css={["pages/team", "base/halves", "base/forms"]} js={["pages/team"]} data={data} links={data.TEAM.map((t) => [t[2], `/team/${t[0]}`])}>
      <Markup html={teamHtml} />
      <div id="card" aria-hidden="true" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />
    </Shell>
  );
}
