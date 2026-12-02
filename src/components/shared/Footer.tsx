import { getTranslations } from "next-intl/server";
import { BrandWordmark } from "@/components/shared/Icons";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "footer" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  const otherLocale: Locale = locale === "ar" ? "en" : "ar";

  return (
    <footer className="bg-navy text-ivory/78 border-t border-ivory/12 pt-[44px] pb-[calc(44px+env(safe-area-inset-bottom,0px))] max-[760px]:pb-[calc(96px+env(safe-area-inset-bottom,0px))] text-[14px]">
      <div className="wrap flex flex-wrap items-center justify-between gap-5">
        <Link href="/" aria-label={t("brandAria")}>
          <BrandWordmark
            locale={locale}
            variant="ivory"
            className="h-[36px] w-auto block"
          />
        </Link>

        <nav aria-label={t("aria")} className="flex flex-wrap gap-5">
          <Link
            href="/showroom"
            className="no-underline hover:text-ivory hover:underline"
          >
            {t("showroom")}
          </Link>
          <a
            href="#quote"
            className="no-underline hover:text-ivory hover:underline"
          >
            {t("quote")}
          </a>
          <WhatsAppLink
            placement="footer"
            message={tCommon("waGeneric")}
            className="no-underline hover:text-ivory hover:underline"
          >
            {t("whatsappSales")}
          </WhatsAppLink>
          <Link
            href="/privacy"
            className="no-underline hover:text-ivory hover:underline"
          >
            {t("privacy")}
          </Link>
          <Link
            href="/"
            locale={otherLocale}
            lang={otherLocale}
            className="no-underline hover:text-ivory hover:underline"
          >
            {t("switchLang")}
          </Link>
        </nav>

        <p className="m-0">{t("copyright")}</p>
      </div>
    </footer>
  );
}
