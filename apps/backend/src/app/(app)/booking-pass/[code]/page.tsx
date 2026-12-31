import Image from "next/image";
import { notFound } from "next/navigation";

import { connectToDatabase } from "@/lib/mongodb";
import { LangButton } from "@/components/LangButton";
import { getLang } from "@/site/i18n/server";
import { Booking } from "@/models/Booking";
import { Device } from "@/models/Device";
import { Lab } from "@/models/Lab";
import { Member } from "@/models/Member";

export const dynamic = "force-dynamic";
export const metadata = { title: "Booking pass · AILO", robots: { index: false } };

type PassBooking = {
  borrowerName: string;
  memberCardId?: string;
  status: string;
  startDateTime: Date;
  endDateTime: Date;
  lab?: { name?: string; location?: string };
  device?: { name?: string };
  member?: { photo?: string; approvedAs?: string; requestedAs?: string };
};

const TEXT = {
  en: {
    brand: "AILO lab access", pass: "Booking pass", invalid: "Not valid", invalidSub: (st: string) => `This booking is ${st}.`,
    early: "Not started yet", earlySub: (d: string) => `Valid from ${d} WIB.`, expired: "Expired", expiredSub: (d: string) => `Ended ${d} WIB.`,
    valid: "Valid now", validSub: (d: string) => `Until ${d} WIB.`, noCard: "No member card", booked: "Booked", location: "Location", from: "From", until: "Until",
    foot: 'Staff: check the photo matches the person and the status says "Valid now".', lab: "AILO lab",
  },
  id: {
    brand: "Akses lab AILO", pass: "Tiket peminjaman", invalid: "Tidak berlaku", invalidSub: (st: string) => `Status peminjaman ini: ${({ pending: "menunggu persetujuan", rejected: "ditolak", cancelled: "dibatalkan" } as Record<string, string>)[st] ?? st}.`,
    early: "Belum mulai", earlySub: (d: string) => `Berlaku mulai ${d} WIB.`, expired: "Sudah berakhir", expiredSub: (d: string) => `Berakhir ${d} WIB.`,
    valid: "Berlaku", validSub: (d: string) => `Sampai ${d} WIB.`, noCard: "Tanpa kartu member", booked: "Dipinjam", location: "Lokasi", from: "Mulai", until: "Selesai",
    foot: 'Petugas: pastikan foto sesuai dengan orangnya dan statusnya "Berlaku".', lab: "Lab AILO",
  },
};

const fmt = (d: Date, lang: "en" | "id") =>
  new Date(d).toLocaleString(lang === "id" ? "id-ID" : "en-GB", { timeZone: "Asia/Jakarta", weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/**
 * Opened by scanning the QR in the approval email. Lab staff check the big
 * status: the pass is only valid between the booked start and end time.
 */
export default async function BookingPassPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!code || code.length < 16) notFound();

  await connectToDatabase();
  // Referenced models must be registered before populate.
  void Lab;
  void Device;
  void Member;
  const booking = await Booking.findOne({ accessCode: code })
    .populate("lab", "name location")
    .populate("device", "name")
    .populate("member", "photo approvedAs requestedAs")
    .lean<PassBooking>();
  if (!booking) notFound();
  const lang = await getLang();
  const say = TEXT[lang];

  const now = new Date();
  const start = new Date(booking.startDateTime);
  const end = new Date(booking.endDateTime);
  const state =
    booking.status !== "approved" && booking.status !== "completed"
      ? { key: "invalid", title: say.invalid, sub: say.invalidSub(booking.status) }
      : now < start
        ? { key: "early", title: say.early, sub: say.earlySub(fmt(start, lang)) }
        : now > end
          ? { key: "expired", title: say.expired, sub: say.expiredSub(fmt(end, lang)) }
          : { key: "valid", title: say.valid, sub: say.validSub(fmt(end, lang)) };

  const what = booking.device?.name ? `${booking.device.name} · ${booking.lab?.name ?? ""}` : booking.lab?.name ?? say.lab;

  return (
    <main className="pass-shell" lang={lang}>
      <div className="pass-card">
        <div className="pass-brand">
          <span className="pass-mark">
            <Image src="/logo-square.png" alt="AILO" width={26} height={26} />
          </span>
          <span>
            <strong>{say.brand}</strong>
            <small>{say.pass}</small>
          </span>
          <LangButton lang={lang} />
        </div>

        <div className={`pass-status pass-${state.key}`} role="status">
          <span className="pass-status-title">{state.title}</span>
          <span className="pass-status-sub">{state.sub}</span>
        </div>

        <div className="pass-person">
          {booking.member?.photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- member photo from uploads
            <img src={booking.member.photo} alt={booking.borrowerName} />
          ) : (
            <span className="pass-avatar">{booking.borrowerName.charAt(0).toUpperCase()}</span>
          )}
          <span>
            <strong>{booking.borrowerName}</strong>
            <small>{booking.memberCardId ?? say.noCard}</small>
            {(booking.member?.approvedAs || booking.member?.requestedAs) && <small>{booking.member.approvedAs ?? booking.member.requestedAs}</small>}
          </span>
        </div>

        <dl className="pass-details">
          <dt>{say.booked}</dt>
          <dd>{what}</dd>
          {booking.lab?.location && (
            <>
              <dt>{say.location}</dt>
              <dd>{booking.lab.location}</dd>
            </>
          )}
          <dt>{say.from}</dt>
          <dd>{fmt(start, lang)} WIB</dd>
          <dt>{say.until}</dt>
          <dd>{fmt(end, lang)} WIB</dd>
        </dl>
        <p className="pass-foot">{say.foot}</p>
      </div>
    </main>
  );
}
