import { redirect } from "next/navigation";

export default async function LabBookingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/labs?lab=${encodeURIComponent(slug)}#l2`);
}
