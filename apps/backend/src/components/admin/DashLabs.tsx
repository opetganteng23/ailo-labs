"use client";

import Link from "next/link";
import { useState } from "react";

import { DotFigure } from "./DotFigure";

/** Labs panel on the dashboard: one tab per lab, its drawing and what is booked today. */
export function DashLabs({ labs }: { labs: { id: string; city: string; fig: string; today: number }[] }) {
  const [at, setAt] = useState(0);
  const lab = labs[at];
  return (
    <section className="dash-labs">
      <div>
        <h2>Labs</h2>
        {labs.length > 1 && (
          <div className="dash-pick" role="group" aria-label="Lab">
            {labs.map((l, i) => (
              <button key={l.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
                {l.city}
              </button>
            ))}
          </div>
        )}
        <p>{!lab ? "No labs yet" : lab.today ? `${lab.today} ${lab.today === 1 ? "booking" : "bookings"} today` : "No bookings today"}</p>
        <Link href={lab ? "/admin/labs" : "/admin/labs/new"} className="dash-more">
          {lab ? "Edit labs" : "Add a lab"}
        </Link>
      </div>
      {lab && <DotFigure set="campusDots" shape={lab.fig} className="dash-campus" />}
    </section>
  );
}
