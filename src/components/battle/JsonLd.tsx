import type { HistDate, Location } from "@/lib/types";
import { ogBattle } from "@/lib/og";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * schema.org markup for a battle page: the battle as a historical Event,
 * the page as an Article about it, and a breadcrumb back to the atlas.
 */
export default function BattleJsonLd(p: {
  id: string;
  name: string;
  description: string;
  date: HistDate;
  location: Location;
  wikipedia?: string;
  wikidata?: string;
}) {
  const url = `${SITE_URL}/battle/${p.id}`;
  const sameAs = [
    p.wikipedia && `https://en.wikipedia.org/wiki/${encodeURIComponent(p.wikipedia.replace(/ /g, "_"))}`,
    p.wikidata && `https://www.wikidata.org/wiki/${p.wikidata}`,
  ].filter(Boolean);
  const event = {
    "@type": "Event",
    "@id": `${url}#event`,
    name: p.name,
    startDate: p.date.start,
    ...(p.date.end ? { endDate: p.date.end } : {}),
    location: {
      "@type": "Place",
      name: p.location.place || p.location.modernCountry,
      ...(p.location.modernCountry ? { address: { "@type": "PostalAddress", addressCountry: p.location.modernCountry } } : {}),
      geo: { "@type": "GeoCoordinates", latitude: p.location.lat, longitude: p.location.lng },
    },
    description: p.description,
    ...(sameAs.length ? { sameAs } : {}),
  };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      event,
      {
        "@type": "Article",
        "@id": `${url}#page`,
        url,
        headline: p.name,
        description: p.description,
        about: { "@id": `${url}#event` },
        image: `${SITE_URL}${ogBattle(p.id)}`,
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: p.name, item: url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
