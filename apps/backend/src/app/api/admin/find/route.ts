import { NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { Book, Partner, Service } from "@/models/catalog";
import { Lab } from "@/models/Lab";
import { Member } from "@/models/Member";
import { News } from "@/models/News";
import { Project } from "@/models/Project";
import { Research } from "@/models/Research";
import { Team } from "@/models/Team";

export const dynamic = "force-dynamic";

/** Records for "Find anything" in the admin sidebar, matched by title or name. */
export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const words = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 80).split(/\s+/).filter(Boolean).slice(0, 6);
  if (!words.length) return NextResponse.json({ success: true, data: [] });
  const match = (field: string) => ({ $and: words.map((w) => ({ [field]: { $regex: w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } })) });

  // [label, admin address, model, title field]
  const sources = [
    ["News", "/admin/news/", News, "title"],
    ["Project", "/admin/projects/", Project, "title"],
    ["Research", "/admin/research/", Research, "title"],
    ["Team", "/admin/team/", Team, "name"],
    ["Member", "/admin/members?id=", Member, "name"],
    ["Service", "/admin/services/", Service, "title"],
    ["Book", "/admin/books/", Book, "title"],
    ["Partner", "/admin/partners/", Partner, "title"],
    ["Lab", "/admin/labs/", Lab, "name"],
  ] as const;

  try {
    await connectToDatabase();
    const found = await Promise.all(
      sources.map(async ([kind, href, model, field]) => {
        const find = model.find as (filter: object) => ReturnType<typeof News.find>;
        const docs = (await find.call(model, match(field)).select(field).limit(5).lean()) as unknown as Record<string, unknown>[];
        return docs.map((d) => ({ title: String(d[field]), kind, href: `${href}${String(d._id)}` }));
      }),
    );
    return NextResponse.json({ success: true, data: found.flat().slice(0, 10) });
  } catch (error) {
    console.error("Admin search failed", error);
    return NextResponse.json({ success: false, error: "Search failed." }, { status: 503 });
  }
}
