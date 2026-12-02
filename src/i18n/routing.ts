import { defineRouting } from "next-intl/routing";

// English lives at "/", Arabic at "/ar": the same URLs as the current site,
// so existing links, hreflang and the sitemap keep working.
export const routing = defineRouting({
  locales: ["en", "ar"],
  defaultLocale: "en",
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];
