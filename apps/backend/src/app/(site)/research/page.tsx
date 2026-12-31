import { getAreas, getTeam } from "@/site/data";
import { researchHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Research areas", description: "Applied research tracks pursued by AILO, each pairing theory with a deployable system." };

export default async function ResearchPage() {
  const [AREAS, { rows: TEAM }] = await Promise.all([getAreas(), getTeam()]);
  return (
    <Shell active="/research" css={["base/inner", "pages/rooms", "base/forms"]} js={["pages/research-cloud", "pages/rooms"]} data={{ AREAS, TEAM }} links={AREAS.map((a) => [a.name, `/research/${a.slug}`])}>
      <Markup html={researchHtml} />
    </Shell>
  );
}
