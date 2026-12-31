import Link from "next/link";

export type ListView = "grid" | "list" | "board";
export const parseView = (v?: string): ListView => (v === "list" || v === "board" ? v : "grid");

const LABEL: Record<ListView, string> = { grid: "Grid", list: "List", board: "Board" };

/** Grid / List / Board switch. Grid is the default and stays out of the address. */
export function ListViewToggle({ basePath, params, view }: { basePath: string; params: Record<string, string | undefined>; view: ListView }) {
  const href = (next: ListView) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, view: next === "grid" ? undefined : next })) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  return (
    <div role="group" aria-label="View" className="admin2-seg">
      {(["grid", "list", "board"] as const).map((v) => (
        <Link key={v} href={href(v)} className={view === v ? "active" : undefined} aria-current={view === v ? "true" : undefined}>
          {LABEL[v]}
        </Link>
      ))}
    </div>
  );
}
