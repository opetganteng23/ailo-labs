import { getLabs } from "@/site/data";
import { labsHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Labs & equipment", description: "Every AILO lab and its equipment, with live availability." };

export default async function LabsPage() {
  const LABS = await getLabs();
  const empty = `<section class="half first" id="l1"><div class="wrap duo2"><div><h1>Labs &amp; equipment</h1><p>Labs will appear here once they are open for booking.</p><p class="acts"><a class="btn" href="/contact">Contact us</a></p></div></div></section>`;
  return (
    <Shell active="/labs" css={["base/inner", "pages/rooms", "base/forms"]} js={["core/dots", "core/campus", "pages/rooms"]} data={{ LABS }}>
      <Markup html={LABS.length ? labsHtml : empty} />
    </Shell>
  );
}
