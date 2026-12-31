import { getT } from "./i18n/server";
import { Shell } from "./Shell";

/** 404 page, shared by missing entries and by addresses that do not exist at all. */
export async function NotFound() {
  const t = await getT();
  return (
    <Shell css={["base/inner", "base/halves", "base/forms"]}>
      <main id="main">
        <section className="top lost">
          <div className="wrap">
            <h1>{t("We couldn't find that page")}</h1>
            <p className="under">{t("The link may be old or the page may have moved. Head back to the homepage and try again.")}</p>
            <p className="acts">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- public pages run their own scripts, so moving between them is a full page load */}
              <a className="btn" href="/">
                {t("Back to homepage")}
              </a>
            </p>
          </div>
        </section>
      </main>
    </Shell>
  );
}
