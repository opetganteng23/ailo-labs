import { redirect } from "next/navigation";

/** Labs, availability and booking share one page; an older link to a lab opens it with that lab picked. */
export default async function LabPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/labs?lab=${encodeURIComponent(slug)}`);
}
