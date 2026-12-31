import { getNews } from "@/site/data";
import { newsHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Latest from the lab", description: "Research updates, publications, and lab announcements." };

export default async function NewsPage() {
  const NEWS = await getNews();
  return (
    <Shell active="/news" css={["base/inner", "base/halves", "base/forms"]} js={["pages/content"]} data={{ NEWS }} links={NEWS.map((n) => [n.title, `/news/${n.slug}`])}>
      <Markup html={newsHtml} />
    </Shell>
  );
}
