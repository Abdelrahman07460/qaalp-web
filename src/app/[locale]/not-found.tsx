import { hasLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Navbar } from "@/components/shared/Navbar";
import { routing, type Locale } from "@/i18n/routing";

export default async function NotFoundPage() {
  const rawLocale = await getLocale();
  const locale: Locale = hasLocale(routing.locales, rawLocale)
    ? rawLocale
    : routing.defaultLocale;

  const t = await getTranslations({ locale, namespace: "notFound" });
  const rtl = locale === "ar";

  return (
    <>
      <Navbar locale={locale} minimal />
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
            <h2
              className={`mt-10 mb-[10px] text-navy text-balance ${
                rtl
                  ? "font-arabic font-semibold text-[20px] leading-[1.6]"
                  : "font-sans font-medium text-[21px] leading-[1.3] tracking-[-0.005em]"
              }`}
            >
              {t("subheading")}
            </h2>
            <p className="m-0 max-w-[66ch] text-navy/74">{t("body")}</p>
          </div>
        </div>
      </main>
    </>
  );
}
