"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";

/** Top bar of the full-screen editor: the way back, what is being edited and the save button. */
export function StudioBar({ href, section, title, save }: { href: string; section: string; title: string; save: string }) {
  return (
    <header className="studio-bar">
      <Link href={href} className="studio-back">
        {section}
      </Link>
      <span className="studio-title">{title || "Untitled"}</span>
      <button type="submit" className="admin2-btn">
        {save}
      </button>
    </header>
  );
}

export type StudioTab = "details" | "organise" | "story";
const LABELS: Record<StudioTab, string> = { details: "Details", organise: "Organise", story: "5W+1H" };

/**
 * Settings beside the page. Children marked data-tab show under that tab only; all of them
 * stay in the form, so nothing is lost when switching.
 */
export function StudioSide({ tabs, children }: { tabs: StudioTab[]; children: ReactNode }) {
  const [active, setActive] = useState<StudioTab>(tabs[0]);
  const box = useRef<HTMLDivElement>(null);
  // A required field in a hidden tab cannot be focused by the browser, so its tab opens first.
  function reveal(event: FormEvent) {
    const tab = (event.target as HTMLElement).closest<HTMLElement>("[data-tab]")?.dataset.tab as StudioTab | undefined;
    if (!tab || !box.current) return;
    box.current.dataset.active = tab;
    setActive(tab);
  }
  return (
    <div className="studio-side" ref={box} data-active={active} onInvalidCapture={reveal}>
      {tabs.length > 1 && (
        <div className="studio-tabs" role="group" aria-label="Editor panels">
          {tabs.map((t) => (
            <button key={t} type="button" aria-pressed={t === active} onClick={() => setActive(t)}>
              {LABELS[t]}
            </button>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
