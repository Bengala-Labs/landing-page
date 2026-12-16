import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import "./_landing/landing.css";

// Read at build time (static export). Markup: _landing/body.html, behavior: public/landing/landing.js
const dir = join(process.cwd(), "src/app/_landing");
const read = (file: string) => readFileSync(join(dir, file), "utf8");

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const site = "https://bengala.ai";

// The FAQ structured data is read from the markup, so editing an answer in body.html updates it too.
function structuredData(html: string) {
  const faqs = [...html.matchAll(/<summary>(.*?)<i><\/i><\/summary><p>(.*?)<\/p>/g)];
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site}/#organization`,
        name: "Bengala",
        alternateName: "bengala.ai",
        legalName: "Bengala Labs SRL",
        url: site,
        logo: `${site}/icon-512.png`,
        email: "hola@bengala.ai",
        address: { "@type": "PostalAddress", addressLocality: "Santo Domingo", addressCountry: "DO" },
      },
      {
        "@type": "WebSite",
        "@id": `${site}/#website`,
        name: "Bengala",
        url: site,
        inLanguage: "es-DO",
        publisher: { "@id": `${site}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${site}/#faq`,
        mainEntity: faqs.map(([, q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  }).replace(/</g, "\\u003c");
}

export default function Home() {
  const body = read("body.html");
  return (
    <>
      {/* Runs before first paint so the intro doesn't flash the finished page. */}
      <script dangerouslySetInnerHTML={{ __html: read("preload.js") }} />
      <div className="landing" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: body }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(body) }} />
      {/* Plain defer: the page is static HTML, so it doesn't need to wait for React to hydrate. */}
      {/* eslint-disable-next-line @next/next/no-sync-scripts */}
      <script src="/landing/landing.js" defer />
    </>
  );
}
