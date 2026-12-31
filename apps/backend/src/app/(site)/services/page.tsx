import { getServices } from "@/site/data";
import { servicesHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Services", description: "Services for partners, students and the public, backed by AILO's research and labs." };

export default async function ServicesPage() {
  const SERVICES = await getServices();
  return (
    <Shell active="/services" css={["base/inner", "pages/rooms", "base/forms", "pages/services"]} js={["core/dots", "core/service-figures", "pages/services"]} data={{ SERVICES }} links={SERVICES.map((s) => [s.name, `/services/${s.id}`])}>
      <Markup html={servicesHtml} />
    </Shell>
  );
}
