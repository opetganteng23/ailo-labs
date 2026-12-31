import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { getProfilePage } from "@/site/data";
import { profileHtml } from "@/site/pages";
import { Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const load = cache(getProfilePage);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await load((await params).slug);
  if (!profile) return {};
  const { name, position, photo } = profile.person;
  return { title: name, description: `${name}, ${position}. Profil di CoE AILO Telkom University.`, openGraph: { title: name, images: photo ? [photo] : undefined } };
}

export default async function ProfilePage({ params }: Props) {
  const profile = await load((await params).slug);
  if (!profile) notFound();
  const { person, data } = profile;
  return (
    <Shell active="/team" css={["pages/profile", "base/halves", "base/forms"]} js={["pages/profile"]} data={data}>
      <Markup html={profileHtml} />
      <noscript>
        <div className="wrap plain">
          <h1>{person.name}</h1>
          <p>{person.position}</p>
          <p>{person.bio}</p>
        </div>
      </noscript>
    </Shell>
  );
}
