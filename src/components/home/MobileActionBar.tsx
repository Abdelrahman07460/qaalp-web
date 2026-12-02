"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { WhatsAppIcon } from "@/components/shared/Icons";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { Link } from "@/i18n/navigation";

export function MobileActionBar() {
  const t = useTranslations("mbar");
  const tCommon = useTranslations("common");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const seen: Record<string, boolean> = {
      top: true,
      quote: false,
      talk: false,
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          seen[entry.target.id] = entry.isIntersecting;
        }
        setVisible(!seen.top && !seen.quote && !seen.talk);
      },
      { threshold: 0.02 },
    );

    for (const id of ["top", "quote", "talk"]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }

    return () => io.disconnect();
  }, []);

  return (
    <nav
      aria-label={t("aria")}
      className={`hidden max-[760px]:flex gap-2 fixed z-40 left-0 right-0 bottom-0 pt-[10px] px-[max(12px,env(safe-area-inset-left,0px))] pb-[calc(10px+env(safe-area-inset-bottom,0px))] bg-ivory/95 backdrop-blur-[10px] border-t border-navy/14 transition-transform duration-300 ease-out ${
        visible ? "translate-y-0" : "translate-y-[110%]"
      }`}
    >
      <a
        href="#quote"
        className="flex-1 inline-flex items-center justify-center min-h-[46px] px-2 rounded-[4px] border-[1.5px] border-navy bg-transparent text-navy font-semibold text-[15px] leading-[1.1] no-underline whitespace-nowrap hover:bg-navy hover:text-ivory"
      >
        {t("quote")}
      </a>
      <Link
        href="/showroom"
        className="flex-1 inline-flex items-center justify-center min-h-[46px] px-2 rounded-[4px] border-[1.5px] border-navy bg-transparent text-navy font-semibold text-[15px] leading-[1.1] no-underline whitespace-nowrap hover:bg-navy hover:text-ivory"
      >
        {t("showroom")}
      </Link>
      <WhatsAppLink
        placement="mbar"
        message={tCommon("waGeneric")}
        className="flex-[1.3_1_0] inline-flex items-center justify-center gap-2 min-h-[46px] px-2 rounded-[4px] border-[1.5px] border-orange bg-orange text-white font-bold text-[16px] leading-[1.1] no-underline whitespace-nowrap hover:bg-orange-hover hover:border-orange-hover"
      >
        <WhatsAppIcon />
        <span>{t("whatsapp")}</span>
      </WhatsAppLink>
    </nav>
  );
}
