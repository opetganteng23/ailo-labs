"use client";

import { useEffect, useRef } from "react";

/**
 * A page written in the editor's HTML mode brings its own layout: a full-width design whose content sits in
 * its own centred container. The title and short description above it should line up with that container,
 * not with the narrow reading column. This measures the document's inner container and gives the page the same width.
 */
export function DocAlign() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const main = marker.current?.closest("main") as HTMLElement | null;
    const host = main?.querySelector<HTMLElement>(".rte-bleed") ?? null;
    if (!main || !host) return;

    const measure = () => {
      // On a phone the page is already one column; there is nothing to line up with.
      if (window.innerWidth < 900) {
        main.style.maxWidth = "";
        return;
      }
      const hostWidth = host.getBoundingClientRect().width;
      const queue: Element[] = Array.from(host.children);
      let found: HTMLElement | null = null;
      for (let i = 0; i < queue.length && i < 300 && !found; i++) {
        const el = queue[i];
        if (!(el instanceof HTMLElement) || el.tagName === "SCRIPT" || el.tagName === "STYLE") continue;
        const rect = el.getBoundingClientRect();
        const centred = Math.abs((rect.left + rect.right) / 2 - window.innerWidth / 2) < 40;
        if (rect.width >= 320 && rect.width <= hostWidth - 48 && rect.height >= 60 && centred) found = el;
        else queue.push(...Array.from(el.children));
      }
      if (!found) {
        main.style.maxWidth = "";
        return;
      }
      const cs = getComputedStyle(found);
      const content = found.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const mainCs = getComputedStyle(main);
      const gutters = mainCs.boxSizing === "border-box" ? parseFloat(mainCs.paddingLeft) + parseFloat(mainCs.paddingRight) : 0;
      main.style.maxWidth = `${Math.round(Math.min(Math.max(content, 560), 1280) + gutters)}px`;
    };

    measure();
    const timer = window.setTimeout(measure, 400); // the document's script may build its layout a moment after mount
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);
      main.style.maxWidth = "";
    };
  }, []);

  return <span ref={marker} hidden />;
}
