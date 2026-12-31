"use client";

import { useEffect, useRef, useState } from "react";

const day = (v: string) => (v ? new Date(`${v}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "not set yet");

/**
 * The card as it will be issued, next to the review form: it follows the chosen category
 * and date, and counts the verification boxes ticked so far.
 */
export function DeskCard({ name, photo, category }: { name: string; photo?: string; category: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ category, until: "", done: 0, total: 3 });

  useEffect(() => {
    const form = box.current?.closest("form");
    if (!form) return;
    const read = () => {
      const data = new FormData(form);
      const checks = form.querySelectorAll<HTMLInputElement>(".desk-checks input[type=checkbox]");
      setState({ category: String(data.get("approvedAs") ?? category), until: String(data.get("validUntil") ?? ""), done: Array.from(checks).filter((c) => c.checked).length, total: checks.length });
    };
    read();
    form.addEventListener("input", read);
    form.addEventListener("change", read);
    return () => {
      form.removeEventListener("input", read);
      form.removeEventListener("change", read);
    };
  }, [category]);

  return (
    <div ref={box} className="desk-card" data-n={state.done}>
      <div className="desk-card-top">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary uploaded photo
          <img src={photo} alt="" />
        ) : (
          <span className="desk-card-blank">{name.charAt(0).toUpperCase()}</span>
        )}
        <div>
          <b>{name}</b>
          <span>{state.category}</span>
          <span>Valid until {day(state.until)}</span>
        </div>
      </div>
      <p>
        {state.done} of {state.total} checked
      </p>
      <i style={{ width: `${(state.done / (state.total || 1)) * 100}%` }} />
    </div>
  );
}
