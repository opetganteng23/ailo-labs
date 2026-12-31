"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { DotFigure } from "@/components/admin/DotFigure";

/** Sign-in and password pages: dark stage with the dotted drawing on the left, the form on a light sheet. `leaving` slides the sheet away after a successful sign-in. */
export function AuthFrame({ figure, leaving, back = { href: "/", label: "Back to site" }, children }: { figure: string; leaving?: boolean; back?: { href: string; label: string }; children: ReactNode }) {
  return (
    <div className="auth" data-leaving={leaving || undefined}>
      <section className="auth-stage">
        <header className="tools">
          <Link href="/">
            <Image src="/logo-horizontal-white.png" alt="AILO home" width={127} height={40} />
          </Link>
          <button type="button" className="motion">
            Pause motion
          </button>
        </header>
        <DotFigure shape={figure} className="auth-fig" />
        <p>
          Engineering Intelligence, <em>Creating Impact</em>
        </p>
      </section>
      <main>
        <div className="auth-form">{children}</div>
        <footer>
          <Link href={back.href}>{back.label}</Link>
        </footer>
      </main>
    </div>
  );
}

/** Wait for the leaving animation, unless motion is paused. */
export const afterLeaving = (go: () => void) => window.setTimeout(go, document.documentElement.classList.contains("still") ? 0 : 1100);
