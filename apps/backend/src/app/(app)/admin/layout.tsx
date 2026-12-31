import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { AdminFinder } from "@/components/admin/AdminFinder";
import { StageFigure } from "@/components/admin/StageFigure";
import { AdminShell } from "@/components/AdminShell";
import { Toaster } from "@/components/Toaster";
import { getSession, isAdminRole } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Booking } from "@/models/Booking";
import { ContactMessage } from "@/models/ContactMessage";
import { Member } from "@/models/Member";
import { Team } from "@/models/Team";

import { AdminNavLinks } from "./AdminNavLinks";
import { LogoutButton } from "./LogoutButton";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();

  // Only show the admin shell (sidebar, nav) for an actual admin/staff session.
  // A borrower session is also a valid "session" (shared cookie), so this must
  // check the role, not just whether a session exists - otherwise a logged-in
  // borrower visiting /admin/login would see the admin sidebar around it.
  if (!session || !isAdminRole(session.role)) {
    return <>{children}</>;
  }

  let badges: Record<string, number> = {};
  try {
    await connectToDatabase();
    const [members, bookings, messages, team] = await Promise.all([
      Member.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "pending" }),
      ContactMessage.countDocuments({ isRead: false, archived: false }),
      Team.countDocuments({ pendingSince: { $exists: true, $ne: null } }),
    ]);
    badges = { members, bookings, messages, team };
  } catch {
    // Sidebar badge is non-critical; render without it if the DB is unreachable.
  }

  return (
    <AdminShell title="AILO Admin">
      <aside>
        <Link href="/admin/dashboard" className="admin-logo">
          <Image src="/logo-horizontal-white.png" alt="AILO" width={92} height={34} />
          <span>Admin</span>
        </Link>
        <AdminFinder />
        <AdminNavLinks showUsers={session.role === "super_admin"} badges={badges} />
        <div className="admin-account-card">
          <div className="admin-account-avatar">{session.name.charAt(0).toUpperCase()}</div>
          <div className="admin-account-info">
            <span className="admin-account-name">{session.name}</span>
            <span className="admin-account-role">{session.role === "super_admin" ? "Super admin" : session.role}</span>
          </div>
          <LogoutButton />
        </div>
        <div className="tools admin-tools">
          <a href="/" target="_blank">View site</a>
          <button type="button" className="motion">Pause motion</button>
        </div>
      </aside>
      <main>
        <StageFigure />
        {children}
      </main>
      <Toaster />
    </AdminShell>
  );
}
