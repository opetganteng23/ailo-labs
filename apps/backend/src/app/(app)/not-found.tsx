import Link from "next/link";

export const metadata = { title: "Page not found · AILO" };

/** Shown for missing records in the admin and lecturer area, member cards and booking passes. */
export default function NotFound() {
  return (
    <main style={{ minHeight: "70vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 24, textAlign: "center" }}>
      <h1 style={{ margin: 0, fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 700 }}>We couldn&apos;t find that page</h1>
      <p style={{ margin: 0, maxWidth: 460, fontSize: 16, lineHeight: 1.6, color: "#4b575c" }}>The link may be old or the record may have been removed.</p>
      <Link href="/" className="btn">
        Back to homepage
      </Link>
    </main>
  );
}
