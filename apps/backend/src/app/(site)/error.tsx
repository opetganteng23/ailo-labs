"use client";

/** Friendly fallback for any unexpected error while rendering a public page (the real error is only logged). */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="oops">
      <h1>Something went wrong</h1>
      <p>We couldn&apos;t load this page right now. Please try again in a moment.</p>
      <p className="acts">
        <button type="button" className="btn" onClick={reset}>
          Try again
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load is the point after an error */}
        <a className="btn ghost" href="/">
          Back to homepage
        </a>
      </p>
    </main>
  );
}
