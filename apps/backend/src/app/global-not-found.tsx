import { NotFound } from "@/site/NotFound";

import SiteLayout from "./(site)/layout";

export const metadata = { title: "Page not found | AILO", icons: { icon: "/logo-square.png" } };

/** The site has two root layouts, so an address that matches no page at all needs its own full document. */
export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
