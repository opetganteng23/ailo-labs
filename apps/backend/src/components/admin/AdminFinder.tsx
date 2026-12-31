"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Hit = { title: string; kind: string; href: string };

const PAGES: Hit[] = (
  [
    ["Dashboard", "/admin/dashboard"],
    ["Members", "/admin/members"],
    ["Member faculties", "/admin/members/faculties"],
    ["Bookings", "/admin/bookings"],
    ["Messages", "/admin/messages"],
    ["Chatbot", "/admin/chatbot"],
    ["Chatbot documents", "/admin/chatbot/documents"],
    ["Chatbot AI model and API key", "/admin/chatbot/model"],
    ["News", "/admin/news"],
    ["News categories", "/admin/news/categories"],
    ["Research", "/admin/research"],
    ["Projects", "/admin/projects"],
    ["Team", "/admin/team"],
    ["Team categories", "/admin/team/categories"],
    ["Services", "/admin/services"],
    ["Books", "/admin/books"],
    ["Partners", "/admin/partners"],
    ["Labs", "/admin/labs"],
    ["Lab devices", "/admin/labs/devices"],
    ["Settings", "/admin/settings"],
    ["New article", "/admin/news/new", "Action"],
    ["New research", "/admin/research/new", "Action"],
    ["New project", "/admin/projects/new", "Action"],
    ["New team member", "/admin/team/new", "Action"],
    ["New member card", "/admin/members/new", "Action"],
    ["New service", "/admin/services/new", "Action"],
    ["New book", "/admin/books/new", "Action"],
    ["New partner", "/admin/partners/new", "Action"],
    ["New lab", "/admin/labs/new", "Action"],
  ] as [string, string, string?][]
).map(([title, href, kind = "Page"]) => ({ title, href, kind }));

/** "Find anything" (Ctrl K): admin pages, actions and records by title. */
export function AdminFinder() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [word, setWord] = useState("");
  const [records, setRecords] = useState<Hit[]>([]);
  const [at, setAt] = useState(0);

  const open = () => {
    if (document.querySelector("dialog[open]")) return;
    setWord("");
    setRecords([]);
    setAt(0);
    dialog.current?.showModal();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        // Ctrl K inside the text editor adds a link.
        if (e.defaultPrevented || (e.target as HTMLElement | null)?.isContentEditable) return;
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const q = word.trim().toLowerCase();
  useEffect(() => {
    if (q.length < 2) return;
    const stop = new AbortController();
    const wait = setTimeout(() => {
      fetch(`/api/admin/find?q=${encodeURIComponent(q)}`, { signal: stop.signal })
        .then((r) => r.json())
        .then((j) => setRecords(j.success ? j.data : []))
        .catch(() => undefined);
    }, 180);
    return () => {
      clearTimeout(wait);
      stop.abort();
    };
  }, [q]);

  const words = q.split(/\s+/).filter(Boolean);
  const pages = PAGES.filter((p) => words.every((w) => p.title.toLowerCase().includes(w)));
  const hits = [...pages.slice(0, q ? 5 : 8), ...(q.length < 2 ? [] : records)];
  const on = Math.min(at, Math.max(0, hits.length - 1));
  const go = (hit?: Hit) => {
    if (!hit) return;
    dialog.current?.close();
    router.push(hit.href);
  };

  return (
    <>
      <button type="button" className="admin-find" onClick={open}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.500 4.500" />
        </svg>
        <span>Find anything</span>
        <kbd>Ctrl K</kbd>
      </button>
      <dialog ref={dialog} className="admin-jump" aria-label="Find" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <input
          type="text"
          value={word}
          autoComplete="off"
          aria-label="Find a page or record"
          placeholder="Find a page or record"
          onChange={(e) => {
            setWord(e.target.value);
            setAt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (hits.length) setAt((on + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(hits[on]);
            }
          }}
        />
        <ul>
          {hits.map((h, i) => (
            <li key={h.href}>
              <button type="button" className={i === on ? "on" : undefined} onClick={() => go(h)}>
                <span>{h.title}</span>
                <small>{h.kind}</small>
              </button>
            </li>
          ))}
          {hits.length === 0 && <li className="nil">Nothing found.</li>}
        </ul>
      </dialog>
    </>
  );
}
