import Link from "next/link";

import { DashLabs } from "@/components/admin/DashLabs";
import { DashStage, type Waiting } from "@/components/admin/DashStage";
import { startOfToday } from "@/components/admin/WeekCalendar";
import { connectToDatabase } from "@/lib/mongodb";
import { thumb } from "@/lib/thumb";
import { Booking } from "@/models/Booking";
import { Book, Partner, Service } from "@/models/catalog";
import { ContactMessage } from "@/models/ContactMessage";
import { Lab } from "@/models/Lab";
import { Member } from "@/models/Member";
import { News } from "@/models/News";
import { Project } from "@/models/Project";
import { Research } from "@/models/Research";
import { Team } from "@/models/Team";
import { getLabs } from "@/site/data";

export const dynamic = "force-dynamic";

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export default async function AdminDashboardPage() {
  await connectToDatabase();
  const today = startOfToday();
  const [newsCount, draftCount, pendingBookings, projectCount, researchCount, teamCount, serviceCount, bookCount, partnerCount, labCount, pendingMembers, unreadMessages, latest, draft, labs, todays] = await Promise.all([
    News.countDocuments(),
    News.countDocuments({ status: "draft" }),
    Booking.countDocuments({ status: "pending" }),
    Project.countDocuments(),
    Research.countDocuments(),
    Team.countDocuments(),
    Service.countDocuments(),
    Book.countDocuments(),
    Partner.countDocuments(),
    Lab.countDocuments(),
    Member.countDocuments({ status: "pending" }),
    ContactMessage.countDocuments({ isRead: false, archived: false }),
    News.find({ status: "published" }).sort({ publishedAt: -1 }).limit(3).select("title images publishedAt").lean() as unknown as Promise<{ _id: string; title: string; images?: string[]; publishedAt?: Date }[]>,
    News.findOne({ status: "draft" }).sort({ updatedAt: -1 }).select("_id").lean() as unknown as Promise<{ _id: string } | null>,
    getLabs(),
    Booking.find({ status: "approved", startDateTime: { $gte: today, $lt: new Date(today.getTime() + 864e5) } }).select("lab").lean() as unknown as Promise<{ lab?: unknown }[]>,
  ]);
  // Lecturer submissions waiting for an admin (dosen dashboard).
  const [researchReview, projectReview, newsReview, profileReview] = await Promise.all([
    Research.countDocuments({ status: "review" }),
    Project.countDocuments({ publishStatus: "review" }),
    News.countDocuments({ status: "review" }),
    Team.countDocuments({ pendingSince: { $exists: true, $ne: null } }),
  ]);
  const reviewItems = [
    { label: "Research", n: researchReview, href: "/admin/research?status=review" },
    { label: "Projects", n: projectReview, href: "/admin/projects" },
    { label: "News", n: newsReview, href: "/admin/news?status=review" },
    { label: "Team profiles", n: profileReview, href: "/admin/team" },
  ].filter((r) => r.n > 0);


  const waiting: Waiting[] = [
    { shape: "members", n: pendingMembers, label: "applications", headline: plural(pendingMembers, "person wants to join AILO.", pendingMembers ? "people want to join AILO." : "new applications."), text: "Check their proof and photo, then issue the member card.", cta: "Review applications", href: "/admin/members?status=pending" },
    { shape: "bookings", n: pendingBookings, label: "lab requests", headline: plural(pendingBookings, "lab request is waiting.", pendingBookings ? "lab requests are waiting." : "lab requests waiting."), text: "Approving one emails an access QR for the booked time.", cta: "Open the calendar", href: "/admin/bookings?status=pending" },
    { shape: "messages", n: unreadMessages, label: "messages", headline: plural(unreadMessages, "message is unread.", unreadMessages ? "messages are unread." : "unread messages."), text: "Visitors wrote through the contact form.", cta: "Open the inbox", href: "/admin/messages?tab=new" },
    { shape: "team", n: profileReview, label: "profile changes", headline: plural(profileReview, "lecturer changed their profile.", profileReview ? "lecturers changed their profile." : "profile changes to review."), text: "Compare the old and new version before it goes live.", cta: "Review changes", href: "/admin/team" },
    { shape: "news", n: draftCount, label: "drafts", headline: plural(draftCount, "story is still a draft.", draftCount ? "stories are still drafts." : "stories left in draft."), text: draftCount ? "Finish writing, then publish." : "Everything written so far is published or in review.", cta: draft ? "Continue writing" : "Write a story", href: `/admin/news/${draft?._id ?? "new"}` },
  ];
  // What needs work leads; the rest keeps its order.
  waiting.sort((a, b) => Number(b.n > 0) - Number(a.n > 0));

  const totals: [string, number, string][] = [
    ["News", newsCount, "/admin/news"],
    ["Projects", projectCount, "/admin/projects"],
    ["Research", researchCount, "/admin/research"],
    ["Team", teamCount, "/admin/team"],
    ["Services", serviceCount, "/admin/services"],
    ["Books", bookCount, "/admin/books"],
    ["Partners", partnerCount, "/admin/partners"],
    ["Labs", labCount, "/admin/labs"],
  ];

  return (
    <div className="dash">
      <DashStage items={waiting} />
      <div className="dash-body">
        <section className="dash-news-list">
          {reviewItems.length > 0 && (
            <p className="dash-review">
              <strong>Lecturers are waiting for your review.</strong>
              {reviewItems.map((r) => (
                <Link key={r.label} href={r.href}>
                  {r.label} <b>{r.n}</b>
                </Link>
              ))}
            </p>
          )}
          <header>
            <h2>Latest on the site</h2>
            <Link href="/admin/news/new" className="dash-more">
              Write a story
            </Link>
          </header>
          <div className="dash-latest">
            {latest.map((n) => (
              <Link key={String(n._id)} href={`/admin/news/${n._id}`}>
                {n.images?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element -- already a small optimized copy
                  <img src={thumb(n.images[0], 640)} alt="" />
                ) : (
                  <span className="dots" />
                )}
                <b>{n.title}</b>
                <small>{n.publishedAt ? new Date(n.publishedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }) : ""}</small>
              </Link>
            ))}
            {latest.length === 0 && <p>Nothing published yet.</p>}
          </div>
          <nav className="dash-all" aria-label="All content">
            {totals.map(([label, n, href]) => (
              <Link key={label} href={href}>
                <b>{n}</b>
                {label}
              </Link>
            ))}
          </nav>
        </section>
        <DashLabs labs={labs.map((l) => ({ id: l.id, city: l.city, fig: l.fig, today: todays.filter((b) => String(b.lab) === l.id).length }))} />
      </div>
    </div>
  );
}
