import type { MetadataRoute } from "next";

import { isPreviewDeployment, siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (isPreviewDeployment()) {
    // Preview pages send X-Robots-Tag. Allow crawlers to see that header.
    return { rules: { userAgent: "*", allow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteUrl("/sitemap.xml"),
  };
}
