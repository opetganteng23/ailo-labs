"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { DotFigure } from "./DotFigure";

const SHAPES = ["members", "messages", "team", "news", "bookings", "chatbot", "research", "projects", "services", "books", "partners", "labs", "users", "settings"];

/** Drawing in the stage behind the page title. The dashboard picks its own shape through a "stage-figure" event. */
export function StageFigure() {
  const section = usePathname()?.split("/")[2] ?? "";
  const [picked, setPicked] = useState("");
  useEffect(() => {
    const on = (e: Event) => setPicked((e as CustomEvent<string>).detail);
    window.addEventListener("stage-figure", on);
    return () => window.removeEventListener("stage-figure", on);
  }, []);
  const shape = SHAPES.includes(section) ? section : section === "profile" ? "team" : section === "dashboard" ? picked || "chart" : "chart";
  return <DotFigure shape={shape} className="stage-fig" />;
}
