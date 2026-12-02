import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  BrandingWays,
  FaqAndTalk,
  HeroAndSpecs,
  HowItWorks,
  PizzaBurgerSplit,
  PlainAndDuo,
  ProofAndNest,
  ShowroomTeaser,
} from "@/components/home/HomeSections";
import { MobileActionBar } from "@/components/home/MobileActionBar";
import { QuoteCalculator } from "@/components/home/QuoteCalculator";
import { QuoteProvider } from "@/components/home/QuoteContext";
import { RevealObserver } from "@/components/home/RevealObserver";
import { Footer } from "@/components/shared/Footer";
import { JsonLd } from "@/components/shared/JsonLd";
import { Navbar } from "@/components/shared/Navbar";
import { SITE_CONFIG } from "@/config/site";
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
    locale === "ar" ? `${SITE_CONFIG.baseUrl}/ar/` : `${SITE_CONFIG.baseUrl}/`;

  return {
    title: t("home.title"),
    description: t("home.description"),
    alternates: {
      canonical,
      languages: {
        en: `${SITE_CONFIG.baseUrl}/`,
        ar: `${SITE_CONFIG.baseUrl}/ar/`,
        "x-default": `${SITE_CONFIG.baseUrl}/`,
      },
    },
    openGraph: {
      type: "website",
      siteName: t("ogSiteName"),
      title: t("home.title"),
      description: t("home.description"),
      url: canonical,
      locale: t("home.ogLocale"),
      images: [
        {
          url: `${SITE_CONFIG.baseUrl}/assets/img/qaalp-og-1200x630.jpg`,
          width: 1200,
          height: 630,
          alt: t("home.ogImageAlt"),
        },
      ],
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const typedLocale: Locale = locale;
  setRequestLocale(typedLocale);

  const tNav = await getTranslations({ locale: typedLocale, namespace: "nav" });
  const tMeta = await getTranslations({
    locale: typedLocale,
    namespace: "meta",
  });
  const tFaq = await getTranslations({
    locale: typedLocale,
    namespace: "home.faq",
  });

  const pageUrl =
    typedLocale === "ar"
      ? `${SITE_CONFIG.baseUrl}/ar/`
      : `${SITE_CONFIG.baseUrl}/`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_CONFIG.baseUrl}/#org`,
        name: "Qaalp",
        alternateName: "قالب",
        url: `${SITE_CONFIG.baseUrl}/`,
        logo: `${SITE_CONFIG.baseUrl}/assets/img/qaalp-mark.svg`,
        description:
          "Bags, boxes, food packs, pizza and burger boxes with your logo, for fashion labels and delivery kitchens in Egypt. See your box in the chat before you order.",
        telephone: SITE_CONFIG.telephone,
        contactPoint: {
          "@type": "ContactPoint",
          telephone: SITE_CONFIG.telephone,
          contactType: "sales",
          areaServed: ["EG", "SA"],
          availableLanguage: ["ar", "en"],
        },
        areaServed: [
          { "@type": "Country", name: "Egypt" },
          { "@type": "Country", name: "Saudi Arabia" },
        ],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Cairo",
          addressCountry: "EG",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Branded packaging",
          itemListElement: [
            {
              "@type": "OfferCatalog",
              name: "Paper and plastic shopping bags",
            },
            { "@type": "OfferCatalog", name: "Food and takeaway packaging" },
            { "@type": "OfferCatalog", name: "Pizza and burger boxes" },
            {
              "@type": "OfferCatalog",
              name: "Hot and cold cups and cup carriers",
            },
            { "@type": "OfferCatalog", name: "Cardboard boxes and mailers" },
            {
              "@type": "OfferCatalog",
              name: "Greaseproof paper, wraps and placemats",
            },
          ],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_CONFIG.baseUrl}/#site`,
        url: `${SITE_CONFIG.baseUrl}/`,
        name: "Qaalp",
        inLanguage: ["en", "ar"],
        publisher: { "@id": `${SITE_CONFIG.baseUrl}/#org` },
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#page`,
        url: pageUrl,
        name: tMeta("home.title"),
        description: tMeta("home.description"),
        inLanguage: typedLocale,
        isPartOf: { "@id": `${SITE_CONFIG.baseUrl}/#site` },
        about: { "@id": `${SITE_CONFIG.baseUrl}/#org` },
        primaryImageOfPage: `${SITE_CONFIG.baseUrl}/assets/img/qaalp-og-1200x630.jpg`,
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        inLanguage: typedLocale,
        mainEntity: (["0", "1", "2", "3", "4", "5"] as const).map((idx) => ({
          "@type": "Question",
          name: tFaq(`items.${idx}.q`),
          acceptedAnswer: {
            "@type": "Answer",
            text: tFaq(`items.${idx}.a`),
          },
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <a
        href="#main"
        className="absolute start-3 -top-[60px] z-[100] px-[14px] py-[10px] bg-navy text-ivory rounded-[4px] no-underline focus:top-3"
      >
        {tNav("skipToContent")}
      </a>
      <Navbar locale={typedLocale} />
      <QuoteProvider>
        <main id="main">
          <HeroAndSpecs locale={typedLocale} />
          <PlainAndDuo locale={typedLocale} />
          <HowItWorks locale={typedLocale} />
          <ShowroomTeaser locale={typedLocale} />
          <BrandingWays locale={typedLocale} />
          <QuoteCalculator locale={typedLocale} />
          <ProofAndNest locale={typedLocale} />
          <PizzaBurgerSplit locale={typedLocale} />
          <FaqAndTalk locale={typedLocale} />
        </main>
        <Footer locale={typedLocale} />
        <MobileActionBar />
        <RevealObserver />
      </QuoteProvider>
    </>
  );
}
