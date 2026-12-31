import { RichContent } from "@/components/RichContent";
import { stripHtml } from "@/lib/htmlText";
import { isHtmlDocument, renderRichText } from "@/lib/sanitizeHtml";

import { getProjects, getTeam } from "./data";
import { getT } from "./i18n/server";
import { Shell } from "./Shell";

const pic = (file: string, w: number) => (file.startsWith("/") && !/\.(svg|gif)$/i.test(file) ? `/_next/image?url=${encodeURIComponent(file)}&w=${w}&q=75` : file);

/** Same rule as cutName/bare in public/site/js/core/util.js. */
const cutName = (full: string) => full.split(",")[0].replace(/([a-z]{3,})\.$/, "$1");
const bare = (full: string) =>
  cutName(full)
    .replace(/^((Assoc|Prof|Dr|Ir|Capt)\.\s*)+/g, "")
    .trim();

/** Names a project goes by in running text; the card title is always one of them. */
const ALIAS: Record<string, RegExp> = {
  "notam-ai-generator": /NOTAM AI/,
  "safe-me-ai-maturity-assessment-v-01": /SAFE-ME/,
  "edunusa-v-01": /EduNusa/,
  "startup-inkubasi-nusa-inspira-teknologi": /Nusa Inspira/,
};

const REACTIONS: [string, string][] = [
  ["keren", "Keren"],
  ["inspiratif", "Inspiratif"],
  ["wow", "Wow"],
  ["belajarBaru", "Belajar baru"],
];

export type ArticleProps = {
  kind: "news" | "research" | "project" | "service";
  slug: string;
  active: string;
  title: string;
  /** Short description; shown in the header. */
  summary?: string;
  image?: string;
  content?: string;
  /** Category or status above the title, linking to the filtered list. */
  tag: { label: string; href: string };
  meta: string[];
  reactions?: Record<string, number>;
  /** Slugs of the people attached to this entry in the admin; without any, people named in the text are used. */
  people?: string[];
  back: { label: string; href: string };
};

/** Detail page of anything written in the CMS editor: news, research, and projects or services without a designed page. */
export async function Article(a: ArticleProps) {
  const wide = isHtmlDocument(a.content);
  const text = stripHtml(a.content ?? "");
  const minutes = Math.max(1, Math.round(text.split(/\s+/).length / 200));
  const [{ rows: team }, projects, t] = await Promise.all([getTeam(), getProjects(), getT()]);

  const named = `${a.title} ${text}`;
  const listed = team.filter((row) => a.people?.includes(row[0]));
  const people = (
    listed.length
      ? listed
      : team.filter((row) => {
          const name = bare(row[2]);
          return name.includes(" ") ? named.includes(name) : new RegExp(`Prof\\.?\\s*(Dr\\.?\\s*)?${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(named);
        })
  ).slice(0, 6);
  const related = a.kind === "project" ? [] : projects.filter((p) => ALIAS[p.slug]?.test(named) || (p.name.length > 5 && named.includes(p.name))).slice(0, 3);
  const cover = a.image && !wide ? a.image : "";

  const tools = (
    <>
      <section className="a-read" data-reader>
        <button type="button" id="hear" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path className="p" d="M8 5.500v13l10.500-6.500z" />
            <path className="s" d="M8 6v12M16 6v12" />
          </svg>
          <span>{t("Dengarkan")}</span>
        </button>
        <div role="group" aria-label={t("Ukuran huruf")}>
          <button type="button" data-z="-1" aria-label={t("Perkecil huruf")}>
            A−
          </button>
          <button type="button" data-z="1" aria-label={t("Perbesar huruf")}>
            A+
          </button>
        </div>
        <p className="a-say" role="status" />
      </section>
      {related.length > 0 && (
        <section>
          <h2>{t("Proyek terkait")}</h2>
          {related.map((p) => (
            <a key={p.slug} className="mini" href={`/projects/${p.slug}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- same optimizer address as the page scripts use */}
              <img src={pic(p.img, 640)} alt="" loading="lazy" />
              <span data-no-t>{p.name}</span>
            </a>
          ))}
        </section>
      )}
      {people.length > 0 && (
        <section>
          <h2>{t(listed.length ? "Tim" : "Disebut di halaman ini")}</h2>
          <ul className="crew">
            {people.map((m) => (
              <li key={m[0]}>
                <a href={`/team/${m[0]}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- same optimizer address as the page scripts use */}
                  <img src={pic(m[1], 128)} alt="" loading="lazy" />
                  <span>
                    {cutName(m[2])}
                    <small>{t(m[3])}</small>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {a.kind !== "service" && (
        <section>
          <h2>{t("Gimana menurut kamu?")}</h2>
          <div className="react" data-kind={a.kind} data-slug={a.slug}>
            {REACTIONS.map(([key, label]) => (
              <button key={key} type="button" data-r={key} aria-pressed="false">
                {t(label)}
                <small>{a.reactions?.[key] || ""}</small>
              </button>
            ))}
          </div>
        </section>
      )}
      <section>
        <h2>{t("Bagikan")}</h2>
        <div className="sends">
          <a suppressHydrationWarning data-to="https://wa.me/?text=" href="https://wa.me/">
            WhatsApp
          </a>
          <a suppressHydrationWarning data-to="https://twitter.com/intent/tweet?url=" href="https://twitter.com/">
            X
          </a>
          <a suppressHydrationWarning data-to="https://t.me/share/url?url=" href="https://t.me/">
            Telegram
          </a>
          <button type="button" id="copy">
            {t("Salin tautan")}
          </button>
        </div>
      </section>
    </>
  );

  return (
    <Shell active={a.active} css={["base/inner", "base/halves", "base/forms"]} js={["pages/article"]}>
      <main id="main">
        <div id="read" aria-hidden="true" suppressHydrationWarning />
        <article>
          <header className={cover ? "ahero" : "ahero plain"}>
            <div className="wrap">
              <div className="txt">
                <a className="tag" href={a.tag.href}>
                  {t(a.tag.label)}
                </a>
                <h1 lang="id" data-no-t>{a.title}</h1>
                {a.summary && (a.kind !== "news" || wide) && <p className="sum" lang="id" data-no-t>{a.summary}</p>}
                <p className="meta">{[...a.meta, wide ? "" : `${minutes} menit baca`].filter(Boolean).map((x) => t(x)).join(" · ")}</p>
              </div>
              {cover && (
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element -- same optimizer address as the page scripts use */}
                  <img src={pic(cover, 1200)} alt="" />
                </figure>
              )}
            </div>
          </header>
          {wide ? (
            <>
              <RichContent className="rte-body rte-bleed" html={renderRichText(a.content ?? "")} />
              <div className="page after">
                <div className="wrap rail2">{tools}</div>
              </div>
            </>
          ) : (
            <div className={cover ? "page a" : "page a nofig"}>
              <div className="wrap art">
                {a.content ? <div lang="id" data-no-t style={{ display: "contents" }}>
                  <RichContent className="text rte-body" html={renderRichText(a.content)} />
                </div> : <div className="text" lang="id" data-no-t>{a.summary && <p>{a.summary}</p>}</div>}
                <aside className="rail2">{tools}</aside>
              </div>
            </div>
          )}
        </article>
        <div className="pend">
          <div className="wrap">
            <a className="back" href={a.back.href}>
              {t(a.back.label)}
            </a>
          </div>
        </div>
        <dialog id="zoom" aria-label={t("Image")} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `<img alt="">` }} />
      </main>
    </Shell>
  );
}

/** First sentence or two for the description tag. */
export const brief = (s?: string) => stripHtml(s ?? "").replace(/\s+/g, " ").trim().slice(0, 155);
