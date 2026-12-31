"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type Waiting = { shape: string; n: number; label: string; headline: string; text: string; cta: string; href: string };

/** Top of the dashboard: the work that is waiting takes turns as the headline, and the drawing follows it. */
export function DashStage({ items }: { items: Waiting[] }) {
  const [at, setAt] = useState(0);
  const [hold, setHold] = useState(false);
  const now = items[at];

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("stage-figure", { detail: now.shape }));
  }, [now.shape]);

  return (
    <div className="admin2-header dash-stage">
      <div className="dash-say" key={at}>
        <h1>
          <em>{now.n || "No"}</em> {now.headline}
        </h1>
        <p>{now.text}</p>
        <Link href={now.href} className="admin2-btn">
          {now.cta}
        </Link>
      </div>
      <div className={`dash-tabs${hold ? " hold" : ""}`} role="group" aria-label="Waiting for you">
        {items.map((item, i) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={i === at}
            onClick={() => {
              setHold(true);
              setAt(i);
            }}
            onAnimationEnd={(e) => {
              if (e.animationName === "dash-time" && !hold) setAt((i + 1) % items.length);
            }}
          >
            <b>{item.n}</b>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
