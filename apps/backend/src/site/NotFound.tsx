import { Shell } from "./Shell";

/** 404 page, shared by missing entries and by addresses that do not exist at all. */
export function NotFound() {
  return (
    <Shell css={["base/inner", "base/halves", "base/forms"]}>
      <main id="main">
        <section className="top lost">
          <div className="wrap">
            <h1>We couldn&apos;t find that page</h1>
            <p className="under">The link may be old or the page may have moved. Head back to the homepage and try again.</p>
            <p className="acts">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- public pages run their own scripts, so moving between them is a full page load */}
              <a className="btn" href="/">
                Back to homepage
              </a>
            </p>
          </div>
        </section>
      </main>
    </Shell>
  );
}
