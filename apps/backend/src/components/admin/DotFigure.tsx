"use client";

import { useEffect, useRef } from "react";

type Show = (shape: string) => void;
declare global {
  interface Window {
    adminDots?: (canvas: HTMLCanvasElement) => Show;
    campusDots?: (canvas: HTMLCanvasElement) => Show;
    ailoDots?: Promise<void>;
  }
}

/** The public site's dot engine plus the admin shapes. Classic scripts with top-level names, so they may load only once per document. */
function load(): Promise<void> {
  window.ailoDots ??= ["core/util", "core/dots", "admin/figures", "core/campus"].reduce(
    (before, file) =>
      before.then(
        () =>
          new Promise<void>((done, fail) => {
            const s = document.createElement("script");
            s.src = `/site/js/${file}.js`;
            s.onload = () => done();
            s.onerror = () => fail(new Error(file));
            document.head.append(s);
          }),
      ),
    Promise.resolve(),
  );
  return window.ailoDots;
}

/** Dotted drawing that flows from one shape to the next whenever `shape` changes. Decorative only. */
export function DotFigure({ shape, className, set = "adminDots" }: { shape: string; className?: string; set?: "adminDots" | "campusDots" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const show = useRef<Show | null>(null);
  const wanted = useRef(shape);

  useEffect(() => {
    wanted.current = shape;
    show.current?.(shape);
  }, [shape]);

  useEffect(() => {
    let gone = false;
    load()
      .then(() => {
        if (gone || show.current || !ref.current || !window[set]) return;
        show.current = window[set](ref.current);
        show.current(wanted.current);
      })
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, [set]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
