"use client";

/** EN / ID switch for the pages that are not drawn by the public site's scripts. */
export function LangButton({ lang }: { lang: "en" | "id" }) {
  const other = lang === "id" ? "en" : "id";
  return (
    <button
      type="button"
      className="lang-btn"
      lang={other}
      aria-label={other === "id" ? "Ganti ke Bahasa Indonesia" : "Switch to English"}
      onClick={() => {
        document.cookie = `lang=${other}; path=/; max-age=31536000; samesite=lax`;
        location.reload();
      }}
    >
      {other.toUpperCase()}
    </button>
  );
}
