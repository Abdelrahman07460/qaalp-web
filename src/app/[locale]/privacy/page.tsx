import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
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
    locale === "ar"
      ? `${SITE_CONFIG.baseUrl}/ar/privacy/`
      : `${SITE_CONFIG.baseUrl}/privacy/`;

  return {
    title: t("privacy.title"),
    description: t("privacy.description"),
    alternates: {
      canonical,
      languages: {
        en: `${SITE_CONFIG.baseUrl}/privacy/`,
        ar: `${SITE_CONFIG.baseUrl}/ar/privacy/`,
        "x-default": `${SITE_CONFIG.baseUrl}/privacy/`,
      },
    },
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const typedLocale: Locale = locale;
  setRequestLocale(typedLocale);

  const t = await getTranslations({
    locale: typedLocale,
    namespace: "privacy",
  });
  const rtl = typedLocale === "ar";

  return (
    <>
      <Navbar locale={typedLocale} minimal />
      <main className="py-[clamp(80px,11vw,150px)]">
        <div className="wrap max-w-[820px]">
          <h1
            className={
              rtl
                ? "m-0 text-navy text-balance font-arabic font-semibold text-[clamp(28px,3.4vw,46px)] leading-[1.5]"
                : "m-0 text-navy text-balance font-sans font-medium text-[clamp(30px,3.8vw,52px)] leading-[1.1] tracking-[-0.015em]"
            }
          >
            {t("heading")}
          </h1>

          <div>
            {(["0", "1", "2", "3", "4"] as const).map((idx) => (
              <div key={idx}>
                <h2
                  className={`mt-10 mb-[10px] text-navy text-balance ${
                    rtl
                      ? "font-arabic font-semibold text-[20px] leading-[1.6]"
                      : "font-sans font-medium text-[21px] leading-[1.3] tracking-[-0.005em]"
                  }`}
                >
                  {t(`sections.${idx}.title`)}
                </h2>
                <p className="m-0 max-w-[66ch] text-navy/74">
                  {t(`sections.${idx}.body`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
