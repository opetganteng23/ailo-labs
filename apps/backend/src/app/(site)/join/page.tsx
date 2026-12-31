import { listMemberFaculties } from "@/lib/memberFacultiesDb";
import { RESEARCH_INTEREST_OPTIONS } from "@/lib/researchInterestOptions";
import { WORK_KINDS } from "@/lib/teamWorks";
import { joinHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Become an AILO member", description: "Register as an AILO member and get a digital member card." };

export default async function JoinPage() {
  const FACULTIES = await listMemberFaculties();
  return (
    <Shell active="/join" css={["base/inner", "pages/rooms", "base/forms"]} js={["pages/rooms"]} data={{ FACULTIES, TOPICS: RESEARCH_INTEREST_OPTIONS, WORK_KINDS: WORK_KINDS.map((k) => [k.value, k.label]) }}>
      <Markup html={joinHtml} />
    </Shell>
  );
}
