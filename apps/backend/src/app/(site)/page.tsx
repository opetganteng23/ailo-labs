import type { Metadata } from "next";

import { stripHtml } from "@/lib/htmlText";
import { safeHref } from "@/lib/teamWorks";
import { getAreas, getBooks, getLabs, getNews, getPartners, getProjects, getServices, getSettings, getTeam } from "@/site/data";
import { homeHtml, homeOverlays, type HomeView } from "@/site/home";
import { homeNav, Markup, Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

const LEDE = "AILO advances artificial intelligence and optimization to transform research, education, and industry into impactful solutions for Indonesia and beyond based on SAFE AI.";

export const metadata: Metadata = { description: LEDE };

const HELLO = "Halo! Saya Ask AILO, asisten virtual CoE AILO Telkom University. Ada yang bisa saya bantu seputar riset, proyek, atau peminjaman lab?";
/** Opening questions of the chatbot. The answers are only shown in the typed preview; asking one goes to the real chatbot. */
const CHAT = [
  ["Apa itu SAFE AI?", "SAFE AI adalah kerangka di balik setiap inovasi AILO: Secure/Sustainable, Accurate/Accountable, Fast/Fair, dan Explainable/Ethical."],
  ["Bagaimana cara meminjam lab?", "Pilih lab dan jamnya di halaman Labs, masukkan nomor kartu member, lalu konfirmasinya dikirim lewat email. Tidak perlu membuat akun."],
  ["Bagaimana cara jadi member?", "Daftar online, tim kami memverifikasi data kamu, lalu kartu member digital dengan QR dikirim lewat email."],
];

/** The About text (rich text or plain) as separate paragraphs. */
function paragraphs(body?: string): string[] {
  return (body ?? "")
    .replace(/<\/(p|h[1-6]|li|div|blockquote)>/gi, "\n\n")
    .split(/\n\s*\n/)
    .map((p) => stripHtml(p).trim())
    .filter(Boolean);
}

/** A button target set in Admin > Settings: a panel on this page, a page here, or an http(s) address. */
const link = (raw: string | undefined, fallback: string) => (/^#[\w-]+$/.test(raw ?? "") ? raw! : safeHref(raw) || fallback);

export default async function HomePage() {
  const [settings, news, projects, { rows: team }, services, books, partners, labs, areas] = await Promise.all([
    getSettings(),
    getNews(),
    getProjects(),
    getTeam(),
    getServices(),
    getBooks(),
    getPartners(),
    getLabs(),
    getAreas(),
  ]);
  const h = settings.homepage ?? {};
  const body = paragraphs(settings.about?.body);
  const logos = partners.filter((p) => p.image).map((p) => [p.image, p.title, Boolean(p.logoDark)]);
  const safeNews = news.find((n) => /kerangka.*roadmap|roadmap.*kerangka/i.test(n.title));

  const view: HomeView = {
    kicker: h.heroKicker?.trim() || "Telkom University · Center of Excellence",
    title: h.heroTitle?.trim() || "Engineering Intelligence, Creating Impact",
    lede: h.heroSubtitle?.trim() || LEDE,
    cta: [
      [h.ctaText?.trim() || "Explore our research", link(h.ctaLink, "#about")],
      [h.secondaryCtaText?.trim() || "Book a lab", link(h.secondaryCtaLink, "#labs")],
    ],
    stats: [
      [h.stat1Value?.trim() || String(projects.length), h.stat1Label?.trim() || "Projects"],
      [h.stat2Value?.trim() || String(team.length), h.stat2Label?.trim() || "Researchers"],
      [h.stat3Value?.trim() || String(labs.length), h.stat3Label?.trim() || "Labs & facilities"],
    ],
    about: {
      title: settings.about?.title?.trim() || "Telkom University's Center of Excellence of AI for Learning and Optimization",
      intro:
        body[0] ??
        "Center of Excellence (CoE) Artificial Intelligence for Learning and Optimization (AILO) adalah pusat riset dan inovasi unggulan Telkom University yang menghadirkan kecerdasan artifisial dari laboratorium ke dunia nyata, baik di ranah akademik maupun industri.",
      more: body.slice(1),
    },
    areas: areas.slice(0, 3).map((a) => ({ slug: a.slug, name: a.name })),
    safeNews: safeNews ? `/news/${safeNews.slug}` : "",
    roadmap: safeHref(settings.about?.image),
    labs: labs.slice(0, 3).map(({ key, city, fig, inUse }) => ({ key, city, fig, inUse })),
    has: { partners: logos.length > 0, news: news.length > 0, projects: projects.length > 0, team: team.length > 0, services: services.length > 0, books: books.length > 0, chat: settings.chatbot?.isEnabled !== false },
  };

  const PAGES = [
    ...labs.map((l) => ["Lab", l.name, `/labs?lab=${encodeURIComponent(l.key)}`, `lab pinjam peminjaman book ${l.city} ${l.address}`]),
    ...areas.map((a) => ["Research", a.name, `/research?area=${encodeURIComponent(a.slug)}`, `riset ${a.lede}`]),
    ["Page", "Ajukan peminjaman", "/labs", "lab booking alat"],
    ["Page", "Become a member", "/join", "daftar join anggota kartu"],
    ["Page", "Contact form", "/contact", "kontak email hubungi"],
    ["Page", "Partners", "/partners", "mitra kerja sama"],
    ...(books.length ? [["Page", "Books", "/books", "buku publikasi"]] : []),
  ];
  const panels = new Set([...Object.entries(view.has).flatMap(([k, on]) => (on ? [k] : [])), ...(labs.length ? ["labs"] : [])]);
  const nav = homeNav(panels);

  return (
    <Shell
      css={["base/forms", "components/services-panel", "components/bookshelf", "components/flipbook", "components/chatbot"]}
      js={["home/field", "core/robot", "home/app", "home/map", "core/dots", "core/campus", "core/service-figures", "home/services", "core/book-figures", "core/flipbook", "core/bookshelf", "home/books", "home/motion", "home/safe"]}
      data={{ NEWS: news, PROJECTS: projects, TEAM: team, SERVICES: services.map(({ id, name, need, short, fig, find }) => ({ id, name, need, short, fig, find })), BOOKS: books, PARTNERS: logos, PAGES, CHAT, CHAT_HELLO: settings.chatbot?.welcomeMessage?.trim() || HELLO }}
      links={[...news.slice(0, 9).map((n): [string, string] => [n.title, `/news/${n.slug}`]), ...projects.map((p): [string, string] => [p.name, `/projects/${p.slug}`]), ["Team", "/team"], ["Services", "/services"]]}
      home={{ nav, overlays: homeOverlays(view, nav.replace(/ data-in="[^"]*"/g, "")) }}
    >
      <Markup html={homeHtml(view)} />
    </Shell>
  );
}
