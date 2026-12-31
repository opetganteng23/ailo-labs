import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { connectToDatabase } from "@/lib/mongodb";
import { categoriesOf } from "@/lib/teamCats";
import { Service } from "@/models/catalog";
import { Article, brief } from "@/site/Article";
import { designedService } from "@/site/curated";
import { getContact } from "@/site/data";
import { serviceHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
type Doc = { title: string; description?: string; content?: string; image?: string; categories?: string[]; editorLayout?: boolean };

const load = cache(async (slug: string) => {
  await connectToDatabase();
  return Service.findOne({ slug, status: "published" }).lean<Doc>();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await load(slug);
  if (!item) return {};
  return { title: item.title, description: brief(designedService({ slug, editorLayout: item.editorLayout })?.short ?? item.description), openGraph: { title: item.title, images: item.image ? [item.image] : undefined } };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await load(slug);
  if (!item) notFound();

  const designed = designedService({ slug, editorLayout: item.editorLayout });
  if (designed) {
    const contact = await getContact();
    return (
      <Shell active="/services" css={["base/inner", "pages/rooms", "base/forms", "pages/services"]} js={["core/dots", "core/service-figures", "pages/services"]} data={{ CURRENT: slug, SERVICES: [{ ...designed, name: item.title }], CONTACT: { wa: contact.wa } }}>
        <Markup html={serviceHtml} />
      </Shell>
    );
  }
  return (
    <Article
      kind="service"
      slug={slug}
      active="/services"
      title={item.title}
      summary={item.description}
      image={item.image}
      content={item.content}
      tag={{ label: categoriesOf(item)[0] ?? "Services", href: "/services" }}
      meta={[]}
      back={{ label: "All services", href: "/services" }}
    />
  );
}
