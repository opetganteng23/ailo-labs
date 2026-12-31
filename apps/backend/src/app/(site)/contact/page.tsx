import { getContact } from "@/site/data";
import { contactHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Get in touch with AILO", description: "Questions about research, collaboration, labs or membership." };

export default async function ContactPage() {
  const contact = await getContact();
  return (
    <Shell active="/contact" css={["base/inner", "pages/rooms", "base/forms"]} js={["pages/rooms"]}>
      <Markup html={contactHtml(contact)} />
    </Shell>
  );
}
