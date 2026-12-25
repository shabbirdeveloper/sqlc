import Link from "next/link";

import { instagramUrl, whatsappNumber } from "@/content/contact";
import { countries } from "@/content/countries";
import { academyDescription, type CurrencyFees, type Question } from "@/content/faq";
import { siteName, siteUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";

type JsonLdNode = Record<string, unknown>;
type Breadcrumb = { name: string; href: string };

export function JsonLd({ data }: { data: JsonLdNode }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function academyOrganization() {
  return {
    "@type": "EducationalOrganization",
    "@id": siteUrl("/#organization"),
    name: siteName,
    url: siteUrl("/"),
    logo: siteUrl("/sqlc-logo.png"),
  };
}

/** The full description of the academy for search engines and AI assistants. Other pages refer to it by its @id. */
export function academyProfile() {
  return {
    ...academyOrganization(),
    description: academyDescription,
    telephone: `+${whatsappNumber}`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "admissions",
      telephone: `+${whatsappNumber}`,
      url: siteUrl("/en/contact"),
    },
    sameAs: [instagramUrl],
    areaServed: countries.map(({ names }) => ({ "@type": "Country", name: names.en })),
    knowsAbout: ["Quran reading", "Tajweed", "Hifz", "Tafseer", "Shia Islamic studies", "Shia Fiqh", "Nahjul Balagha", "Sahifa Sajjadiya"],
  };
}

export function faqSchema(questions: readonly Question[]) {
  return {
    "@type": "FAQPage",
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

/** Monthly plans as offers. Pass only currencies the page shows. */
export function offersSchema(fees: readonly CurrencyFees[]) {
  return fees.flatMap(({ code, plans }) => plans.map(({ classes, minutes, amount }) => ({
    "@type": "Offer",
    name: `${classes} one-to-one classes a month, ${minutes} minutes each`,
    price: amount,
    priceCurrency: code,
    url: siteUrl("/en/pricing"),
  })));
}

export function BreadcrumbTrail({
  items,
  className,
}: {
  items: readonly Breadcrumb[];
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm", className)}>
      <ol className="flex flex-wrap items-center gap-2">
        {items.map(({ name, href }, index) => (
          <li key={href} className="flex items-center gap-2">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {index === items.length - 1 ? (
              <span aria-current="page" className="font-medium">{name}</span>
            ) : (
              <Link href={href} className="hover:underline">{name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function breadcrumbSchema(items: readonly Breadcrumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, href }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: siteUrl(href),
    })),
  };
}
