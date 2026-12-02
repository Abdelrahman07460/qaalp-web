import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { JsonLd } from "@/components/shared/JsonLd";
import { ShowroomClient } from "@/components/showroom/ShowroomClient";
import { SITE_CONFIG } from "@/config/site";
import { SHOWROOM_PRODUCTS } from "@/data/showroom";
import { routing, type Locale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "meta" });

  const canonical =
    locale === "ar"
      ? `${SITE_CONFIG.baseUrl}/ar/showroom/`
      : `${SITE_CONFIG.baseUrl}/showroom/`;

  return {
    title: t("showroom.title"),
    description: t("showroom.description"),
    alternates: {
      canonical,
      languages: {
        en: `${SITE_CONFIG.baseUrl}/showroom/`,
        ar: `${SITE_CONFIG.baseUrl}/ar/showroom/`,
        "x-default": `${SITE_CONFIG.baseUrl}/showroom/`,
      },
    },
    openGraph: {
      type: "website",
      siteName: t("ogSiteName"),
      title: t("showroom.title"),
      description: t("showroom.description"),
      url: canonical,
      locale: t("showroom.ogLocale"),
      images: [
        {
          url: `${SITE_CONFIG.baseUrl}/assets/showroom/qaalp-showroom-og-1200x630.jpg`,
          width: 1200,
          height: 630,
          alt: t("showroom.ogImageAlt"),
        },
      ],
    },
  };
}

export default async function ShowroomPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const typedLocale: Locale = locale;
  setRequestLocale(typedLocale);

  const tMeta = await getTranslations({
    locale: typedLocale,
    namespace: "meta",
  });
  const tSr = await getTranslations({
    locale: typedLocale,
    namespace: "showroom",
  });

  const homeUrl =
    typedLocale === "ar"
      ? `${SITE_CONFIG.baseUrl}/ar/`
      : `${SITE_CONFIG.baseUrl}/`;
  const pageUrl =
    typedLocale === "ar"
      ? `${SITE_CONFIG.baseUrl}/ar/showroom/`
      : `${SITE_CONFIG.baseUrl}/showroom/`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#page`,
        url: pageUrl,
        name: tMeta("showroom.title"),
        description: tMeta("showroom.description"),
        inLanguage: typedLocale,
        isPartOf: { "@id": `${SITE_CONFIG.baseUrl}/#site` },
        about: { "@id": `${SITE_CONFIG.baseUrl}/#org` },
        primaryImageOfPage: `${SITE_CONFIG.baseUrl}/assets/showroom/qaalp-showroom-og-1200x630.jpg`,
        mainEntity: { "@id": `${pageUrl}#products` },
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#products`,
        name: tSr("jsonLd.listName"),
        numberOfItems: SHOWROOM_PRODUCTS.length,
        itemListElement: SHOWROOM_PRODUCTS.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: tSr(`products.${p.id}.name`),
          description: tSr(`products.${p.id}.spec`),
          url: `${pageUrl}#p-${p.id}`,
          image: `${SITE_CONFIG.baseUrl}/assets/showroom/qaalp-p-${p.id}_1024.webp`,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: tSr("jsonLd.crumbHome"),
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: tSr("jsonLd.crumbShowroom"),
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <ShowroomClient locale={typedLocale} />
    </>
  );
}
