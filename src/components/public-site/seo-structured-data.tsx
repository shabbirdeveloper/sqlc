import Link from "next/link";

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
