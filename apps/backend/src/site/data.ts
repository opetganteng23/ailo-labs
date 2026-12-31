import "server-only";

import { cache } from "react";

import { connectToDatabase } from "@/lib/mongodb";
import { cardSummaryOf, cardTitleOf, sortProjects } from "@/lib/projectCards";
import { refereeMatches } from "@/lib/refereeMatch";
import { categoriesOf, groupTeamByRank, sortTeamByRank } from "@/lib/teamCats";
import { listTeamCategories } from "@/lib/teamCategoriesDb";
import { safeHref, WORK_KINDS, type Work } from "@/lib/teamWorks";
import { Booking } from "@/models/Booking";
import { Book, Partner, Service } from "@/models/catalog";
import { Device } from "@/models/Device";
import { Lab } from "@/models/Lab";
import { News } from "@/models/News";
import { Project } from "@/models/Project";
import { Research } from "@/models/Research";
import { SiteSettings } from "@/models/SiteSettings";
import { Team } from "@/models/Team";

import { DESIGNED_AREAS, designedProject, designedService } from "./curated";

/**
 * Everything the public pages show, read from the database and shaped the way the
 * page scripts in public/site/js expect it (short arrays and plain objects).
 * The curated folder holds the designed layouts of a few projects, services
 * and research areas; an entry without one falls back to its own CMS content.
 */

const PERSON = "/site/img/person.svg";
const COVER = "/site/img/cover.svg";

/** [slug, photo, name, position, category] */
export type TeamRow = [string, string, string, string, string];
export type NewsRow = { slug: string; img: string; tag: string; tags: string[]; date: string; title: string };
export type ProjectRow = { slug: string; img: string; status: string; name: string; text: string };
export type ServiceRow = { id: string; name: string; need: string; short: string; text: string; groups: unknown[]; fig?: string; find?: string };

export const longDate = (d?: Date | string) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }) : "";

const STATUS: Record<string, string> = { ongoing: "Ongoing", completed: "Completed", planned: "Planned" };
export const statusLabel = (s?: string) => STATUS[s ?? ""] ?? "Planned";

const PUBLIC_PROJECT = { publishStatus: { $nin: ["review", "archived"] } };

export type Settings = {
  about?: { title?: string; body?: string; image?: string };
  contact?: { email?: string; phone?: string; address?: string; address2?: string; officeHours?: string };
  socialMedia?: { instagram?: string; linkedin?: string; youtube?: string; twitter?: string };
  homepage?: Record<string, string | undefined>;
  chatbot?: { isEnabled?: boolean; welcomeMessage?: string };
};

export const getSettings = cache(async (): Promise<Settings> => {
  try {
    await connectToDatabase();
    return (await SiteSettings.findOne({ key: "global" }).select("about contact socialMedia homepage chatbot.isEnabled chatbot.welcomeMessage").lean<Settings>()) ?? {};
  } catch {
    // The header and footer still work with the built-in contact details.
    return {};
  }
});

export type Office = { name: string; address: string };

/** Contact details from Admin > Settings, with the known defaults for anything left empty. */
export async function getContact() {
  const { contact, socialMedia } = await getSettings();
  const email = contact?.email?.trim() || "ailo@telkomuniversity.ac.id";
  const phone = contact?.phone?.trim() || "+62 851 2156 8080";
  const digits = phone.replace(/\D/g, "").replace(/^0/, "62");
  const office = (raw: string | undefined, name: string): Office | null => {
    const text = raw?.replace(/\s*\n\s*/g, ", ").trim();
    if (!text) return null;
    // "CoE AILO Headquarters: Gedung ..." keeps its own heading.
    const own = text.match(/^(CoE AILO[^,:;]*?)\s*[:,;]\s*(.+)$/i);
    return own ? { name: own[1], address: own[2] } : { name, address: text };
  };
  const offices = [
    office(contact?.address, "CoE AILO Headquarters") ?? {
      name: "CoE AILO Headquarters",
      address: "Gedung Panambulai Lantai 1, Telkom University Kampus Bandung, Jl. Telekomunikasi No. 1, Terusan Buahbatu, Kab. Bandung, Jawa Barat 40257",
    },
    office(contact?.address2, "CoE AILO Jakarta Chapter"),
  ].filter((o) => o !== null);
  return {
    email,
    phone,
    tel: `tel:+${digits}`,
    wa: `https://wa.me/${digits}`,
    offices,
    hours: contact?.officeHours?.trim() || "",
    social: (
      [
        ["Instagram", socialMedia?.instagram],
        ["LinkedIn", socialMedia?.linkedin],
        ["YouTube", socialMedia?.youtube],
        ["X", socialMedia?.twitter],
      ] as [string, string | undefined][]
    ).flatMap(([label, url]) => (safeHref(url) ? [[label, safeHref(url)] as [string, string]] : [])),
  };
}

type TeamDoc = {
  _id: unknown;
  name: string;
  slug: string;
  photo?: string;
  position: string;
  category?: string;
  categories?: string[];
  displayOrder?: number;
  jenjang?: string;
  studyProgram?: string;
  referee?: string;
  bio?: string;
  email?: string;
  researchInterests?: string[];
  profiles?: Record<string, string | undefined>;
  works?: Work[];
  scopusData?: { hIndex?: number; citationCount?: number; documentCount?: number; publications?: { title?: string; year?: number; journal?: string; doi?: string; link?: string }[] };
};

/** Active team profiles, most senior category first, each under one category. */
export const getTeam = cache(async () => {
  await connectToDatabase();
  const [docs, order] = await Promise.all([Team.find({ isActive: true }).select("-pendingChanges").lean<TeamDoc[]>(), listTeamCategories()]);
  const groups = groupTeamByRank(sortTeamByRank(docs, order), order);
  const rows: TeamRow[] = groups.flatMap((g) => g.items.map((t): TeamRow => [t.slug, t.photo || PERSON, t.name, t.position, g.category]));
  return { docs, rows, groups: groups.map((g) => [g.category, g.items.length] as [string, number]) };
});

const LINKS: [string, string][] = [
  ["googleScholar", "Google Scholar"],
  ["sinta", "SINTA"],
  ["scopus", "Scopus"],
  ["orcid", "ORCID"],
  ["linkedin", "LinkedIn"],
];

/** People type these in as an address, a bare domain or an ID; only what can become a real link is shown. */
function profileLink(key: string, raw?: string): string {
  const v = raw?.trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return safeHref(v);
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v)) return safeHref(`https://${v}`);
  if (key === "orcid" && /^(\d{4}-){3}\d{3}[\dX]$/i.test(v)) return `https://orcid.org/${v}`;
  if (key === "scopus" && /^\d+$/.test(v)) return `https://www.scopus.com/authid/detail.uri?authorId=${v}`;
  if (key === "sinta" && /^\d+$/.test(v)) return `https://sinta.kemdiktisaintek.go.id/authors/profile/${v}`;
  return "";
}

const KIND_LABEL = new Map<string, string>(WORK_KINDS.map((k) => [k.value, k.label]));

/** [year, title, venue, link, kind], newest first; Scopus titles already listed by hand are not repeated. */
function worksOf(t: TeamDoc): [number, string, string, string, string][] {
  const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
  const own = (t.works ?? []).map((w): [number, string, string, string, string] => [w.year ?? 0, w.title, w.description ?? "", safeHref(w.url), KIND_LABEL.get(w.kind) ?? "Lainnya"]);
  const seen = new Set(own.map((w) => plain(w[1])));
  const scopus = (t.scopusData?.publications ?? []).flatMap((p): [number, string, string, string, string][] =>
    p.title && !seen.has(plain(p.title)) ? [[p.year ?? 0, p.title, p.journal ?? "", safeHref(p.link) || (p.doi ? safeHref(`https://doi.org/${p.doi}`) : ""), "Publikasi"]] : [],
  );
  return [...own, ...scopus].sort((a, b) => b[0] - a[0]);
}

const programOf = (t: TeamDoc) => [t.jenjang, t.studyProgram].filter(Boolean).join(" - ");

/** What the team page needs about each person: interests, study program and how many works. */
export async function getTeamPage() {
  const { docs, rows, groups } = await getTeam();
  const PROFILES = Object.fromEntries(docs.map((t) => [t.slug, { program: programOf(t), interests: t.researchInterests ?? [], count: worksOf(t).length }]));
  return { TEAM: rows, PROFILES, GROUPS: groups };
}

/** One person in full, plus everybody's interests so the page can connect colleagues. */
export async function getProfilePage(slug: string) {
  const { docs, rows } = await getTeam();
  const me = docs.find((t) => t.slug === slug);
  if (!me) return null;
  const [projects, research, PROJECTS] = await Promise.all([
    Project.find({ ...PUBLIC_PROJECT, teamMembers: me._id }).sort({ publishedAt: -1, createdAt: -1 }).select("title slug status").lean<{ title: string; slug: string; status?: string }[]>(),
    Research.find({ relatedTeamMembers: me._id, status: "published" }).sort({ publishedAt: -1, createdAt: -1 }).select("title slug").lean<{ title: string; slug: string }[]>(),
    getProjects(),
  ]);
  const mentor = me.referee ? docs.filter((t) => t !== me && refereeMatches(me.referee, t.name)).slice(0, 1) : [];
  const students = docs.filter((t) => t !== me && refereeMatches(t.referee, me.name));
  const s = me.scopusData;
  const full = {
    role: me.position,
    badges: [...categoriesOf(me), s?.hIndex != null ? `h-index ${s.hIndex}` : "", s?.citationCount != null ? `${s.citationCount} sitasi Scopus` : ""].filter(Boolean),
    program: programOf(me),
    email: me.email ?? "",
    bio: me.bio ?? "",
    interests: me.researchInterests ?? [],
    links: LINKS.flatMap(([k, label]) => (profileLink(k, me.profiles?.[k]) ? [[label, profileLink(k, me.profiles?.[k])]] : [])),
    works: worksOf(me),
    projects: projects.map((p) => [p.title, `/projects/${p.slug}`, p.status ?? "planned"]),
    research: research.map((r) => [r.title, `/research/${r.slug}`]),
    mentor: mentor.map((t) => t.slug),
    referee: me.referee ?? "",
    students: students.map((t) => t.slug),
  };
  const PROFILES = { ...Object.fromEntries(docs.map((t) => [t.slug, { interests: t.researchInterests ?? [] } as object])), [slug]: full };
  return { person: me, data: { TEAM: rows, PROFILES, PROJECTS, CURRENT: slug } };
}

export const getNews = cache(async (): Promise<NewsRow[]> => {
  await connectToDatabase();
  const docs = await News.find({ status: "published" })
    .sort({ publishedAt: -1, createdAt: -1 })
    .select("title slug category categories publishedAt createdAt images")
    .lean<{ title: string; slug: string; category?: string; categories?: string[]; publishedAt?: Date; createdAt?: Date; images?: string[] }[]>();
  return docs.map((n) => {
    const tags = categoriesOf(n);
    return { slug: n.slug, img: n.images?.[0] || COVER, tag: tags[0] ?? "News", tags, date: longDate(n.publishedAt ?? n.createdAt), title: n.title };
  });
});

type ProjectDoc = { title: string; slug: string; description: string; status?: string; images?: string[]; cardTitle?: string; cardSummary?: string; editorLayout?: boolean; publishedAt?: Date; createdAt?: Date };

const projectDocs = cache(async () => {
  await connectToDatabase();
  return sortProjects(await Project.find(PUBLIC_PROJECT).select("title slug description status images cardTitle cardSummary editorLayout publishedAt createdAt").lean<ProjectDoc[]>());
});

export async function getProjects(): Promise<ProjectRow[]> {
  return (await projectDocs()).map((p) => ({ slug: p.slug, img: p.images?.[0] || COVER, status: statusLabel(p.status), name: cardTitleOf(p), text: cardSummaryOf(p) }));
}

/** Headline figures for the projects list. */
export async function getProjectFacts() {
  return Object.fromEntries(
    (await projectDocs()).flatMap((p) => {
      const c = designedProject(p);
      return c ? [[p.slug, { facts: c.facts, lede: c.lede }]] : [];
    }),
  );
}

type CatalogDoc = { title: string; slug: string; description?: string; editorLayout?: boolean };

export const getServices = cache(async (): Promise<ServiceRow[]> => {
  await connectToDatabase();
  const docs = await Service.find({ status: "published" }).sort({ order: 1, title: 1 }).select("title slug description editorLayout").lean<CatalogDoc[]>();
  return docs.map((s) => {
    const c = designedService(s), text = s.description?.trim() ?? "";
    return c ? { ...c, name: s.title } : { id: s.slug, name: s.title, need: s.title, short: text, text, groups: [] };
  });
});

export async function getAreas() {
  await connectToDatabase();
  const [docs, { docs: people, rows }] = await Promise.all([
    Research.find({ status: "published" }).sort({ publishedAt: -1, createdAt: -1 }).select("title slug description relatedTeamMembers").lean<{ title: string; slug: string; description: string; relatedTeamMembers?: unknown[] }[]>(),
    getTeam(),
  ]);
  const at = (slug: string) => DESIGNED_AREAS.findIndex((a) => a.slug === slug);
  const rank = (slug: string) => (at(slug) < 0 ? DESIGNED_AREAS.length : at(slug));
  return [...docs]
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .map((r) => {
      const c = DESIGNED_AREAS[at(r.slug)];
      const related = people.find((t) => String(t._id) === String(r.relatedTeamMembers?.[0]))?.slug;
      const lead = c && rows.some((t) => t[0] === c.lead) ? c.lead : (related ?? "");
      return { slug: r.slug, name: r.title, lede: r.description, lead, intro: c?.intro ?? "", focus: c?.focus ?? [], way: c?.way ?? null, road: c?.road ?? null };
    });
}

export const getPartners = cache(async () => {
  await connectToDatabase();
  return Partner.find({ status: "published" }).sort({ order: 1, title: 1 }).select("title description image link logoDark").lean<{ title: string; description?: string; image?: string; link?: string; logoDark?: boolean }[]>();
});

export const hasBooks = cache(async () => {
  try {
    await connectToDatabase();
    return (await Book.exists({ status: "published" })) !== null;
  } catch {
    return false;
  }
});

const bareName = (full: string) =>
  full
    .split(",")[0]
    .replace(/^((Assoc|Prof|Dr|Ir|Capt)\.\s*)+/g, "")
    .trim()
    .toLowerCase();

/** Books for the shelf. The author field is free text, so names that match a team profile become links. */
export const getBooks = cache(async () => {
  await connectToDatabase();
  const [docs, { rows }] = await Promise.all([
    Book.find({ status: "published" }).sort({ order: 1, title: 1 }).lean<{ title: string; slug: string; description?: string; author?: string; year?: string; image?: string; file?: string; link?: string }[]>(),
    getTeam(),
  ]);
  return docs.map((b) => {
    const author = b.author ?? "", low = author.toLowerCase();
    const by = rows.filter((t) => bareName(t[2]).includes(" ") && low.includes(bareName(t[2])));
    // Whoever is left over is listed as plain text; academic titles between the commas are dropped.
    const also = by.length === 0
      ? [author.trim()].filter(Boolean)
      : author.split(/[;&,]|\s(?:dan|and)\s/i).map((n) => n.trim()).filter((n) => n.split(/\s+/).length > 1 && !/^\S+\./.test(n.split(/\s+/).at(-1)!) && !by.some((t) => n.toLowerCase().includes(bareName(t[2]))));
    return { id: b.slug, title: b.title, sub: "", year: b.year ?? "", by: by.map((t) => t[0]), also, text: b.description ?? "", url: /^https?:/i.test(b.link ?? "") ? safeHref(b.link) : "", pdf: safeHref(b.file), img: b.image ?? "" };
  });
});

export const getLabs = cache(async () => {
  await connectToDatabase();
  const now = new Date();
  const [labs, devices, running] = await Promise.all([
    Lab.find({ isActive: true }).sort({ name: 1 }).lean<{ _id: unknown; name: string; slug: string; location?: string; capacity?: number; description?: string; facilities?: string; photos?: string[] }[]>(),
    Device.find().sort({ name: 1 }).lean<{ _id: unknown; name: string; specification?: string; photo?: string; status: string; lab: unknown }[]>(),
    Booking.find({ status: "approved", startDateTime: { $lte: now }, endDateTime: { $gt: now } }).select("lab device").lean<{ lab: unknown; device?: unknown }[]>(),
  ]);
  const cityOf = (l: { name: string; location?: string }) => (/jakarta/i.test(`${l.name} ${l.location ?? ""}`) ? "Jakarta" : /bandung|national campus|panambulai/i.test(`${l.name} ${l.location ?? ""}`) ? "Bandung" : "");
  const rank = (l: { name: string; location?: string }) => (cityOf(l) === "Jakarta" ? 0 : cityOf(l) === "Bandung" ? 1 : 2);
  return [...labs]
    .sort((a, b) => rank(a) - rank(b))
    .map((l) => {
      const city = cityOf(l), alone = city && labs.filter((x) => cityOf(x) === city).length === 1, address = l.location?.trim() ?? "";
      return {
        key: l.slug,
        id: String(l._id),
        slug: l.slug,
        name: l.name,
        city: alone ? city : l.name,
        // The dotted drawing exists for the two campuses; any other lab uses the headquarters.
        fig: city === "Jakarta" ? "jakarta" : "bandung",
        place: address.split(",")[0].slice(0, 60),
        address,
        q: address || `${l.name} Telkom University`,
        capacity: l.capacity ?? 0,
        description: l.description ?? "",
        facilities: l.facilities ?? "",
        photo: l.photos?.[0] ?? "",
        inUse: running.some((b) => String(b.lab) === String(l._id) && !b.device),
        devices: devices.filter((d) => String(d.lab) === String(l._id)).map((d) => ({ id: String(d._id), name: d.name, spec: d.specification ?? "", status: d.status, photo: d.photo ?? "" })),
      };
    });
});
