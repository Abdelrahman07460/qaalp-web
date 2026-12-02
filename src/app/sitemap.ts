import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

// Every page exists in English (no prefix) and Arabic (/ar). Trailing slashes match the
// canonical URLs (next.config.ts sets trailingSlash: true).
const PAGES = ["", "showroom/", "privacy/"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const base = SITE_CONFIG.baseUrl;

  return PAGES.flatMap((page) => {
    const en = `${base}/${page}`;
    const ar = `${base}/ar/${page}`;
    const alternates = { languages: { en, ar, "x-default": en } };
    return [
      { url: en, lastModified, alternates },
      { url: ar, lastModified, alternates },
    ];
  });
}
