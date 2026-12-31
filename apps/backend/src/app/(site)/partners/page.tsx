import { safeHref } from "@/lib/teamWorks";
import { getPartners } from "@/site/data";
import { Shell } from "@/site/Shell";

export const dynamic = "force-dynamic";

export const metadata = { title: "Partners", description: "Institutions and companies AILO works with on research, education and applied projects." };

export default async function PartnersPage() {
  const partners = await getPartners();
  return (
    <Shell css={["base/inner", "base/halves", "base/forms"]}>
      <main id="main">
        <section className="top">
          <div className="wrap">
            <h1>Our partners</h1>
            <p className="under">Institutions and companies AILO works with on research, education and applied projects.</p>
          </div>
        </section>
        <section className="page">
          <div className="wrap">
            {partners.length === 0 && <p>Our partners will appear here soon.</p>}
            <ul className="allies">
              {partners.map((p, i) => {
                const href = safeHref(p.link);
                const inner = (
                  <>
                    <span className={p.logoDark ? "logo dk" : "logo"}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary uploaded logo */}
                      {p.image ? <img src={p.image} alt="" loading="lazy" /> : null}
                    </span>
                    <b>{p.title}</b>
                    {p.description && <span className="about">{p.description}</span>}
                  </>
                );
                return (
                  <li key={`${p.title}-${i}`}>
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        {inner}
                      </a>
                    ) : (
                      <div>{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>
    </Shell>
  );
}
