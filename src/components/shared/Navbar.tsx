"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { BrandWordmark, WhatsAppIcon } from "@/components/shared/Icons";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

interface NavbarProps {
  locale: Locale;
  minimal?: boolean;
}

export function Navbar({ locale, minimal = false }: NavbarProps) {
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(minimal);

  const otherLocale: Locale = locale === "ar" ? "en" : "ar";

  useEffect(() => {
    if (minimal) {
      setScrolled(true);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [minimal]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const linkCls =
    "text-[15px] leading-none no-underline text-navy/74 py-1.5 border-b-[1.5px] border-transparent transition-colors hover:text-navy hover:border-orange max-[900px]:block max-[900px]:py-[15px] max-[900px]:border-b max-[900px]:border-navy/14 max-[900px]:text-[17px]";

  return (
    <header
      id="nav"
      className={`sticky top-0 z-50 h-[var(--nav-h)] bg-ivory/90 backdrop-blur-[10px] backdrop-saturate-[1.3] border-b transition-colors duration-200 ${
        scrolled ? "border-navy/14" : "border-transparent"
      }`}
    >
      <div className="wrap h-full flex items-center gap-6">
        <Link
          className="block flex-none no-underline"
          href="/"
          aria-label={t("brandAria")}
        >
          <BrandWordmark
            locale={locale}
            className="h-[34px] max-[900px]:h-[30px] w-auto block"
          />
        </Link>

        {!minimal ? (
          <nav
            id="links"
            aria-label={t("mainAria")}
            className={`items-center gap-[26px] max-[1100px]:gap-[18px] ms-auto ${
              menuOpen
                ? "max-[900px]:flex max-[900px]:fixed max-[900px]:top-[var(--nav-h)] max-[900px]:left-0 max-[900px]:right-0 max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-0 max-[900px]:px-[var(--gut)] max-[900px]:pt-2 max-[900px]:pb-[18px] max-[900px]:bg-ivory max-[900px]:border-b max-[900px]:border-navy/14 max-[900px]:shadow-[0_20px_40px_rgba(19,36,68,0.08)]"
                : "flex max-[900px]:hidden"
            }`}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setMenuOpen(false);
            }}
          >
            <Link
              href="/showroom"
              className={`${linkCls} text-navy font-medium`}
            >
              {t("showroom")}
            </Link>
            <a href="#how" className={linkCls}>
              {t("how")}
            </a>
            <a href="#quote" className={linkCls}>
              {t("quote")}
            </a>
            <a
              href="#pizza"
              className={`${linkCls} min-[901px]:max-[1100px]:hidden`}
            >
              {t("pizza")}
            </a>
            <a
              href="#faq"
              className={`${linkCls} min-[901px]:max-[1100px]:hidden`}
            >
              {t("faq")}
            </a>
          </nav>
        ) : null}

        <div
          className={`flex items-center gap-[10px] ${
            minimal ? "ms-auto" : "max-[900px]:ms-auto"
          }`}
        >
          <Link
            href={pathname}
            locale={otherLocale}
            lang={otherLocale}
            hrefLang={otherLocale}
            className={`inline-flex items-center justify-center min-w-[46px] h-[40px] px-[10px] border-[1.5px] border-navy/26 rounded-[4px] no-underline text-navy hover:border-navy ${
              locale === "ar"
                ? "font-sans text-[13px] font-medium tracking-[0.06em]"
                : "font-arabic text-[15px] font-medium"
            }`}
          >
            {t("switchLang")}
          </Link>

          {!minimal ? (
            <>
              <WhatsAppLink
                placement="nav"
                message={tCommon("waGeneric")}
                className="inline-flex items-center justify-center gap-2.5 min-h-[44px] px-4 rounded-[4px] border-[1.5px] border-orange bg-orange text-white font-bold text-[19px] leading-[1.1] no-underline whitespace-nowrap transition-colors hover:bg-orange-hover hover:border-orange-hover max-[900px]:w-[44px] max-[900px]:px-0"
              >
                <WhatsAppIcon />
                <span className="max-[900px]:hidden">{t("talkToSales")}</span>
              </WhatsAppLink>

              <button
                id="burger"
                type="button"
                aria-controls="links"
                aria-expanded={menuOpen}
                aria-label={t("menuAria")}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="hidden max-[900px]:grid w-[44px] h-[44px] border-[1.5px] border-navy/26 rounded-[4px] bg-transparent cursor-pointer place-items-center"
              >
                <span
                  className={`block w-[18px] h-[1.5px] bg-navy my-[3px] transition-all duration-200 ${
                    menuOpen ? "translate-y-[4.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block w-[18px] h-[1.5px] bg-navy my-[3px] transition-all duration-200 ${
                    menuOpen ? "opacity-0" : ""
                  }`}
                />
                <span
                  className={`block w-[18px] h-[1.5px] bg-navy my-[3px] transition-all duration-200 ${
                    menuOpen ? "-translate-y-[4.5px] -rotate-45" : ""
                  }`}
                />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
