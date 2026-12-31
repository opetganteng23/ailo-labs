import Image from "next/image";

import { LangButton } from "@/components/LangButton";
import { getBaseUrl } from "@/lib/baseUrl";
import { connectToDatabase } from "@/lib/mongodb";
import { getLang, translator } from "@/site/i18n/server";
import { Member } from "@/models/Member";
import { MemberCard } from "@/components/MemberCard";

export const dynamic = "force-dynamic";

const NAV: [string, string][] = [
  ["Home", "/"], ["About", "/#about"], ["News", "/news"], ["Research", "/research"], ["Projects", "/projects"], ["Labs", "/labs"],
  ["Team", "/team"], ["Services", "/services"], ["Join", "/join"], ["Contact", "/contact"],
];

const TEXT = {
  en: {
    title: "Member verification",
    valid: "Valid AILO member card",
    missing: (id: string) => `No member found with card ID "${id}".`,
    invalid: (id: string, why: string) => `Card ${id} is not currently valid (${why}).`,
    qr: "The QR code leads back to this page, which confirms the card is still valid.",
    status: { pending: "waiting for review", rejected: "rejected", expired: "expired" } as Record<string, string>,
  },
  id: {
    title: "Verifikasi member",
    valid: "Kartu member AILO berlaku",
    missing: (id: string) => `Tidak ada member dengan ID kartu "${id}".`,
    invalid: (id: string, why: string) => `Kartu ${id} sedang tidak berlaku (${why}).`,
    qr: "Kode QR mengarah kembali ke halaman ini, yang memastikan kartunya masih berlaku.",
    status: { pending: "menunggu peninjauan", rejected: "ditolak", expired: "kedaluwarsa" } as Record<string, string>,
  },
};

export default async function VerifyMemberPage({ params }: { params: Promise<{ cardId: string }> }) {
  const { cardId } = await params;
  const lang = await getLang();
  const t = translator(lang);
  const say = TEXT[lang];
  await connectToDatabase();
  const member = await Member.findOne({ cardId }).lean<{
    name: string;
    approvedAs?: string;
    requestedAs: string;
    affiliation?: string;
    photo?: string;
    cardId?: string;
    validUntil?: Date;
    reviewedAt?: Date;
    createdAt?: Date;
    status: string;
  }>();

  const isValid =
    !!member &&
    member.status === "approved" &&
    (!member.validUntil || new Date(member.validUntil).getTime() >= new Date().getTime());

  return (
    <div className="verify" lang={lang}>
      <header className="verify-stage">
        <div className="verify-bar">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the public site is a separate root, so this is a full load */}
          <a href="/" aria-label="AILO home">
            <Image src="/logo-horizontal-white.png" alt="AILO" width={118} height={44} priority />
          </a>
          <nav aria-label="Main">
            {NAV.map(([label, href]) => (
              <a key={href} href={href}>
                {t(label)}
              </a>
            ))}
          </nav>
          <LangButton lang={lang} />
        </div>
        <h1>{say.title}</h1>
        <p className={`verify-state ${isValid ? "ok" : "no"}`} role="status">
          {isValid ? say.valid : !member ? say.missing(cardId) : say.invalid(cardId, say.status[member.status === "approved" ? "expired" : member.status] ?? member.status)}
        </p>
      </header>
      <main className="verify-main">
        {member && isValid && (
          <>
            <MemberCard
              data={{
                name: member.name,
                cardId: member.cardId!,
                category: member.approvedAs ?? member.requestedAs,
                affiliation: member.affiliation,
                photo: member.photo,
                validUntil: member.validUntil,
                issuedAt: member.reviewedAt ?? member.createdAt,
                verifyUrl: `${await getBaseUrl()}/verify/${member.cardId}`,
              }}
            />
            <p className="verify-foot">{say.qr}</p>
          </>
        )}
      </main>
    </div>
  );
}
