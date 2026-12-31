import type { ReactNode } from "react";

import { getContact, hasBooks } from "./data";
import { esc } from "./esc";
import { getLang, translateHtml, translator } from "./i18n/server";
import { VERSION } from "./version";

const asset = (file: string) => `/site/${file}?v=${VERSION}`;

const NAV: [string, string][] = [
  ["Home", "/"],
  ["About", "/#about"],
  ["News", "/news"],
  ["Research", "/research"],
  ["Projects", "/projects"],
  ["Labs", "/labs"],
  ["Team", "/team"],
  ["Services", "/services"],
  ["Books", "/books"],
  ["Join", "/join"],
  ["Contact", "/contact"],
];
/** On the homepage the same menu moves between panels: [label, panel, panels that light it up]. */
const HOME_NAV: [string, string, string][] = [
  ["Home", "#top", "top"],
  ["About", "#about", "ways about safe"],
  ["News", "#news", "news"],
  ["Research", "#threads", ""],
  ["Projects", "#projects", "projects"],
  ["Labs", "#labs", "labs"],
  ["Team", "#team", "team"],
  ["Services", "#services", "services"],
  ["Books", "#books", "books"],
];

/** Page data as script constants. "<" is escaped so no title or bio can close the script tag. */
function constants(data: Record<string, unknown>): string {
  return Object.entries(data)
    .map(([name, value]) => `const ${name}=${JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029")};`)
    .join("\n");
}

const chat = (data: Record<string, unknown>, t: (s: string) => string) =>
  Array.isArray(data.CHAT) ? { CHAT: (data.CHAT as string[][]).map((pair) => pair.map(t)), CHAT_HELLO: t(String(data.CHAT_HELLO)) } : {};

const LOGOS = `<img src="/logo-telkomu.png" alt="Telkom University" class="telu"><img src="/logo-horizontal-white.png" alt="AILO" class="ailo">`;

export const homeNav = (panels: Set<string>) =>
  HOME_NAV.filter(([, href]) => !["#news", "#projects", "#labs", "#team", "#services", "#books"].includes(href) || panels.has(href.slice(1)))
    .map(([label, href, on]) => `<a href="${href}"${on ? ` data-in="${on}"` : ""}>${label}</a>`)
    .join("");

export type ShellProps = {
  /** Path of the menu item this page belongs to. */
  active?: string;
  css?: string[];
  js?: string[];
  data?: Record<string, unknown>;
  /** Plain links for visitors and crawlers without JavaScript, since the lists are drawn by script. */
  links?: [string, string][];
  /** Set on the homepage: the panel menu and everything outside the page flow (chatbot, search, mobile menu). */
  home?: { nav: string; overlays: string };
  children: ReactNode;
};

/** Header, footer, styles and scripts around every public page. */
export async function Shell({ active, css = [], js = [], data = {}, links = [], home, children }: ShellProps) {
  const [contact, books, lang] = await Promise.all([getContact(), hasBooks(), getLang()]);
  const t = translator(lang);
  const say = (html: string) => translateHtml(html, lang);
  const other = lang === "id" ? "en" : "id";
  const toggle = `<button type="button" class="lang" data-setlang="${other}" data-no-t lang="${other}" aria-label="${other === "id" ? "Ganti ke Bahasa Indonesia" : "Switch to English"}">${other.toUpperCase()}</button>`;
  const nav = NAV.filter(([, href]) => href !== "/books" || books)
    .map(([label, href]) => `<a href="${href}"${href === active ? ' aria-current="page"' : ""}>${label}</a>`)
    .join("");
  const header = home
    ? `<a class="brand" href="#top" aria-label="AILO home">${LOGOS}</a><nav aria-label="Main">${home.nav}<i id="nav-mark" aria-hidden="true"></i></nav>
  <div class="tools">${toggle}<button class="icon" id="open-search" type="button" aria-label="Search the site"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button><a class="btn ghost" href="#join">Join AILO</a><a class="btn" href="/contact">Contact us</a><button class="icon burger" id="open-menu" type="button" aria-label="Menu"><svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg></button></div>`
    : `<a class="brand" href="/" aria-label="AILO home">${LOGOS}</a><nav aria-label="Main">${nav}</nav><div class="tools">${toggle}<button type="button" class="motion">Pause motion</button></div>`;
  const year = new Date().getFullYear();
  const bigFooter = `<div class="wrap"><div class="f-grid">
      <div><img class="f-logo" loading="lazy" src="/logo-horizontal-white.png" alt="AILO"><p>AI Learning For Optimization, a Center of Excellence under Telkom University, Bandung.</p></div>
      <nav aria-label="Explore"><h2>Explore</h2><a href="/research">Research</a><a href="/projects">Projects</a><a href="/team">Team</a><a href="/labs">Labs</a><a href="/services">Services</a>${books ? '<a href="/books">Books</a>' : ""}<a href="/partners">Partners</a></nav>
      <nav aria-label="AILO"><h2>AILO</h2><a href="/news">News</a><a href="#about">About</a><a href="/join">Become a member</a><a href="/labs">Ajukan peminjaman</a><a href="/login">Lecturer &amp; admin login</a></nav>
      <div><h2>Contact</h2><a href="/contact">Contact form</a><a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a><a href="${esc(contact.tel)}">${esc(contact.phone)}</a>${contact.offices.map((o) => `<address><b>${esc(o.name)}</b>${esc(o.address)}</address>`).join("")}</div>
    </div><div class="f-end"><p>© ${year} AILO · Telkom University Center of Excellence</p><p>${contact.social.map(([label, url]) => `<a href="${esc(url)}">${label}</a>`).join("")}<button type="button" class="motion">Pause motion</button></p></div></div>`;
  const slimFooter = `<div class="wrap"><p>© ${year} AILO · Telkom University Center of Excellence</p><p><a href="/">Home</a><a href="/partners">Partners</a><a href="/join">Join AILO</a><a href="/contact">Contact</a><a href="/login">Lecturer &amp; admin login</a></p></div>`;

  return (
    <>
      {["base/style", ...css, "site"].map((file) => (
        <link key={file} rel="stylesheet" href={asset(`css/${file}.css`)} precedence="site" />
      ))}
      {books && <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('has-books')" }} />}
      <a className="skip" href="#main">
        {t("Skip to content")}
      </a>
      <header id="top-bar" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: say(header) }} />
      {children}
      {links.length > 0 && (
        <noscript>
          <ul className="wrap plain">
            {links.map(([label, href]) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </noscript>
      )}
      <footer className={home ? undefined : "slim"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: say(home ? bigFooter : slimFooter) }} />
      {home && <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: say(home.overlays) }} />}
      <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: constants({ TEAM: [], ...data, ...chat(data, t) }) }} />
      {["core/util", ...js].map((file) => (
        <script key={file} src={asset(`js/${file}.js`)} defer />
      ))}
    </>
  );
}

/** A page body written as markup and filled in by its script. */
export async function Markup({ html }: { html: string }) {
  return <main id="main" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: translateHtml(html, await getLang()) }} />;
}
