import { redirect } from "next/navigation";

/** Books are read from the shelf; an older link to one book opens the shelf with that book picked. */
export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/books?id=${encodeURIComponent(slug)}`);
}
