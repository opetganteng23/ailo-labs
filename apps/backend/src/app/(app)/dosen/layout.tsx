import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { StageFigure } from "@/components/admin/StageFigure";
import { AdminShell } from "@/components/AdminShell";
import { Toaster } from "@/components/Toaster";
import { getSession } from "@/lib/auth";

import { LogoutButton } from "../admin/LogoutButton";

import { DosenNav } from "./DosenNav";

export const metadata = { title: "Lecturer dashboard · AILO" };

/** Shell for lecturers (role "dosen"): same look as the admin console, fewer sections. */
export default async function DosenLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "dosen") redirect("/login?next=/dosen");

  return (
    <AdminShell title="AILO Dosen">
      <aside>
        <Link href="/dosen" className="admin-logo">
          <Image src="/logo-horizontal-white.png" alt="AILO" width={92} height={34} />
          <span>Lecturer</span>
        </Link>
        <DosenNav />
        <div className="admin-account-card">
          <div className="admin-account-avatar">{session.name.charAt(0).toUpperCase()}</div>
          <div className="admin-account-info">
            <span className="admin-account-name">{session.name}</span>
            <span className="admin-account-role">Dosen</span>
          </div>
          <LogoutButton redirectTo="/login" />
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
