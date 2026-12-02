import { preload } from "react-dom";
import { getTranslations } from "next-intl/server";
import { FilmPlayer } from "@/components/home/FilmPlayer";
import { PickQuoteButton } from "@/components/home/PickQuoteButton";
import { WhatsAppIcon } from "@/components/shared/Icons";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

function labelCls(locale: Locale, light = false) {
  const color = light ? "text-ivory/74" : "text-navy/74";
  return locale === "ar"
    ? `block m-0 mb-[14px] font-arabic font-semibold text-[14px] leading-[1.5] ${color}`
    : `block m-0 mb-[14px] font-sans font-normal text-[12.5px] leading-[1.3] tracking-[0.1em] uppercase ${color}`;
}

function h2Cls(locale: Locale, light = false) {
  const color = light ? "text-ivory" : "text-navy";
  return locale === "ar"
    ? `m-0 text-balance font-arabic font-semibold text-[clamp(28px,3.4vw,46px)] leading-[1.5] ${color}`
    : `m-0 text-balance font-sans font-medium text-[clamp(30px,3.8vw,52px)] leading-[1.1] tracking-[-0.015em] ${color}`;
}

function h3Cls(locale: Locale, light = false) {
  const color = light ? "text-ivory" : "text-navy";
  return locale === "ar"
    ? `m-0 text-balance font-arabic font-semibold text-[20px] leading-[1.6] ${color}`
    : `m-0 text-balance font-sans font-medium text-[21px] leading-[1.3] tracking-[-0.005em] ${color}`;
}

const linkCls =
  "group inline-flex items-center gap-2 font-medium underline decoration-navy/26 underline-offset-[5px] decoration-[1.5px] hover:decoration-orange";

export async function HeroAndSpecs({ locale }: { locale: Locale }) {
  preload("/assets/video/qaalp-film-fold-first.jpg", {
    as: "image",
    fetchPriority: "high",
  });

  const t = await getTranslations({ locale, namespace: "home" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <>
      <section
        id="top"
        className="qaalp-hero relative overflow-hidden bg-film-bg max-[900px]:flex max-[900px]:flex-col max-[900px]:bg-ivory"
      >
        <FilmPlayer
          id="fold"
          src720="/assets/video/qaalp-film-fold-720.mp4"
          src480="/assets/video/qaalp-film-fold-480.mp4"
          poster="/assets/video/qaalp-film-fold-first.jpg"
          ariaLabel={t("hero.videoAria")}
          eager
          trackCompleteName="fold"
        />

        <div className="qaalp-hero-wash absolute inset-0 flex items-end pb-[clamp(36px,6vh,72px)] pointer-events-none max-[900px]:relative max-[900px]:inset-auto max-[900px]:block max-[900px]:pt-[26px] max-[900px]:pb-[34px]">
          <div className="w-full px-[var(--gut)]">
            <div className="max-w-[min(560px,40vw)] max-[900px]:max-w-none pointer-events-auto">
              <h1
                className={
                  locale === "ar"
                    ? "m-0 text-navy text-balance font-arabic font-bold text-[clamp(40px,5.2vw,78px)] leading-[1.35]"
                    : "m-0 text-navy text-balance font-sans font-semibold text-[clamp(44px,5.6vw,84px)] leading-[1.02] tracking-[-0.02em]"
                }
              >
                <span
                  className={
                    locale === "ar"
                      ? "block font-arabic font-semibold text-[17px] leading-[1.6] text-navy/74 mb-4"
                      : "block font-sans font-normal text-[clamp(14px,1.1vw,16px)] leading-[1.4] tracking-[0.1em] uppercase text-navy/74 mb-4"
                  }
                >
                  {t("hero.kw")}
                </span>
                {t("hero.title")}
              </h1>

              <p className="mt-5 text-[clamp(17px,1.35vw,19.5px)] leading-[1.6] rtl:leading-[1.85] text-navy max-[900px]:text-navy/74 max-w-[56ch] max-[760px]:hidden">
                {t("hero.lead")}
              </p>

              <div className="flex flex-wrap gap-3 mt-7 max-[760px]:mt-5">
                <WhatsAppLink
                  placement="hero"
                  message={tCommon("waGeneric")}
                  className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-6 rounded-[4px] border-[1.5px] border-orange bg-orange text-white font-bold text-[19px] leading-[1.1] no-underline whitespace-nowrap transition-colors hover:bg-orange-hover hover:border-orange-hover max-[760px]:flex-[1_1_100%]"
                >
                  <WhatsAppIcon />
                  <span>{t("hero.waCta")}</span>
                </WhatsAppLink>
                <a
                  href="#quote"
                  className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 rounded-[4px] border-[1.5px] border-navy bg-ivory/70 text-navy font-semibold text-[16px] leading-[1.1] no-underline whitespace-nowrap transition-colors hover:bg-navy hover:text-ivory max-[760px]:flex-[1_1_100%]"
                >
                  {t("hero.quoteCta")}
                </a>
              </div>

              <Link href="/showroom" className={`${linkCls} mt-[18px]`}>
                {t("hero.showroomLink")}{" "}
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 group-hover:translate-x-[3px] rtl:-scale-x-100 rtl:group-hover:translate-x-[-3px]"
                >
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-navy/14 bg-ivory">
        <div className="wrap grid grid-cols-4 max-[900px]:grid-cols-2">
          {(["0", "1", "2", "3"] as const).map((idx) => (
            <div
              key={idx}
              className={`py-5 pe-[18px] ps-0 max-[900px]:py-[14px] max-[900px]:pe-3 text-navy/74 ${
                locale === "ar"
                  ? "font-arabic font-normal text-[14.5px] leading-[1.6]"
                  : "font-sans font-light text-[14px] leading-[1.4]"
              }`}
            >
              <b
                className={`block text-navy mb-[2px] ${
                  locale === "ar"
                    ? "font-arabic font-semibold text-[18px] leading-[1.5]"
                    : "font-sans font-medium text-[18px] leading-[1.3]"
                }`}
              >
                {t(`specs.${idx}.title`)}
              </b>
              {t(`specs.${idx}.sub`)}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export async function PlainAndDuo({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });

  return (
    <>
      <section
        id="plain"
        className="grid grid-cols-2 max-[900px]:grid-cols-1 min-h-[min(100svh,980px)] max-[900px]:min-h-0 items-stretch border-t border-navy/14"
      >
        <figure className="m-0 relative overflow-hidden bg-beige min-h-[520px] max-[900px]:min-h-0 max-[900px]:aspect-[4/5]">
          <img
            src="/assets/img/qaalp-plain-box_1200.webp"
            srcSet="/assets/img/qaalp-plain-box_720.webp 720w, /assets/img/qaalp-plain-box_1200.webp 1200w"
            sizes="(max-width:900px) 100vw, 50vw"
            width={1200}
            height={1500}
            alt={t("plain.imgAlt")}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </figure>
        <div className="self-center px-[var(--gut)] py-[clamp(48px,7vw,112px)] max-[900px]:pt-10 max-[900px]:pb-16 max-w-[680px] max-[900px]:max-w-none rv">
          <p className={labelCls(locale)}>{t("plain.label")}</p>
          <h2 className={h2Cls(locale)}>{t("plain.heading")}</h2>
          <p className="mt-[22px] text-[clamp(17px,1.35vw,19.5px)] leading-[1.6] rtl:leading-[1.85] text-navy/74 max-w-[56ch]">
            {t("plain.lead")}
          </p>
        </div>
      </section>

      <section
        aria-label={t("duo.aria")}
        className="grid grid-cols-2 max-[760px]:grid-cols-1"
      >
        <figure className="m-0 relative overflow-hidden bg-beige h-[min(92svh,980px)] min-h-[520px] max-[760px]:h-auto max-[760px]:min-h-0 max-[760px]:aspect-[4/5]">
          <img
            src="/assets/img/qaalp-for-labels_1000.webp"
            srcSet="/assets/img/qaalp-for-labels_640.webp 640w, /assets/img/qaalp-for-labels_1000.webp 1000w"
            sizes="(max-width:760px) 100vw, 50vw"
            width={1000}
            height={1250}
            alt={t("duo.labels.imgAlt")}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover block"
          />
          <figcaption className="absolute inset-x-0 bottom-0 p-[clamp(22px,3vw,40px)] text-ivory bg-gradient-to-t from-navy/82 via-navy/50 via-55% to-navy/0">
            <h3 className={h3Cls(locale, true)}>{t("duo.labels.title")}</h3>
            <p className="mt-1.5 text-ivory/88 max-w-[42ch]">
              {t("duo.labels.body")}
            </p>
          </figcaption>
        </figure>

        <figure className="m-0 relative overflow-hidden bg-beige h-[min(92svh,980px)] min-h-[520px] max-[760px]:h-auto max-[760px]:min-h-0 max-[760px]:aspect-[4/5]">
          <img
            src="/assets/img/qaalp-for-kitchens_1000.webp"
            srcSet="/assets/img/qaalp-for-kitchens_640.webp 640w, /assets/img/qaalp-for-kitchens_1000.webp 1000w"
            sizes="(max-width:760px) 100vw, 50vw"
            width={1000}
            height={1250}
            alt={t("duo.kitchens.imgAlt")}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover block"
          />
          <figcaption className="absolute inset-x-0 bottom-0 p-[clamp(22px,3vw,40px)] text-ivory bg-gradient-to-t from-navy/82 via-navy/50 via-55% to-navy/0">
            <h3 className={h3Cls(locale, true)}>{t("duo.kitchens.title")}</h3>
            <p className="mt-1.5 text-ivory/88 max-w-[42ch]">
              {t("duo.kitchens.body")}
            </p>
          </figcaption>
        </figure>
      </section>
    </>
  );
}

export async function HowItWorks({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.how" });

  return (
    <section className="py-[clamp(80px,11vw,150px)]" id="how">
      <div className="wrap">
        <div className="max-w-[760px] mb-[clamp(36px,5vw,64px)] rv">
          <p className={labelCls(locale)}>{t("label")}</p>
          <h2 className={h2Cls(locale)}>{t("heading")}</h2>
        </div>

        <ol className="qaalp-steps grid grid-cols-5 max-[1100px]:grid-cols-3 max-[1100px]:gap-y-7 max-[760px]:grid-cols-1 max-[760px]:gap-y-0 m-0 p-0 border-t border-navy">
          {(["0", "1", "2", "3", "4"] as const).map((idx) => (
            <li
              key={idx}
              className="list-none pt-[22px] pe-[22px] ps-0 max-[760px]:py-5 max-[760px]:px-0 max-[760px]:border-b max-[760px]:border-navy/14 rv"
            >
              <h3 className={`${h3Cls(locale)} mb-2`}>
                {t(`steps.${idx}.title`)}
              </h3>
              <p className="text-navy/74 text-[15.5px]">
                {t(`steps.${idx}.body`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export async function ShowroomTeaser({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.teaser" });

  return (
    <section id="showroom">
      <Link
        href="/showroom"
        className="group relative block text-ivory no-underline overflow-hidden bg-navy"
      >
        <img
          src="/assets/showroom/qaalp-aisle-strip_2560.webp"
          srcSet="/assets/showroom/qaalp-aisle-strip_1600.webp 1600w, /assets/showroom/qaalp-aisle-strip_2560.webp 2560w, /assets/showroom/qaalp-aisle-strip_3840.webp 3840w"
          sizes="(max-width:760px) 1500px, 196vw"
          width={2560}
          height={525}
          alt={t("imgAlt")}
          loading="lazy"
          decoding="async"
          className="block w-full h-[clamp(300px,40vw,640px)] max-[900px]:h-auto max-[900px]:aspect-[4/5] object-cover object-center transition-transform duration-[1200ms] ease-[var(--ease-qaalp)] group-hover:scale-[1.015]"
        />
        <span className="relative block py-[clamp(26px,3.6vw,48px)] bg-navy">
          <span className="w-full px-[var(--gut)] flex items-end justify-between gap-6 flex-wrap">
            <span className="block">
              <span className={labelCls(locale, true)}>{t("label")}</span>
              <span className={`block ${h2Cls(locale, true)}`}>
                {t("heading")}
              </span>
              <span className="block text-ivory/86 max-w-[52ch] mt-[10px]">
                {t("body")}
              </span>
            </span>
            <span className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 rounded-[4px] border-[1.5px] border-ivory text-ivory font-semibold text-[16px] leading-[1.1] whitespace-nowrap transition-colors group-hover:bg-ivory group-hover:text-navy">
              {t("cta")}{" "}
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-x-[3px] rtl:-scale-x-100 rtl:group-hover:translate-x-[-3px]"
              >
                →
              </span>
            </span>
          </span>
        </span>
      </Link>
    </section>
  );
}

export async function BrandingWays({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.ways" });

  return (
    <section className="py-[clamp(80px,11vw,150px)]" id="ways">
      <div className="wrap">
        <div className="max-w-[760px] mb-[clamp(36px,5vw,64px)] rv">
          <p className={labelCls(locale)}>{t("label")}</p>
          <h2 className={h2Cls(locale)}>{t("heading")}</h2>
          <p className="mt-4 text-[clamp(17px,1.35vw,19.5px)] leading-[1.6] rtl:leading-[1.85] text-navy/74 max-w-[56ch]">
            {t("lead")}
          </p>
        </div>

        <div className="grid grid-cols-3 max-[900px]:grid-cols-1 gap-[clamp(14px,1.8vw,24px)]">
          {(["stock", "print", "custom"] as const).map((key) => {
            const dark = key === "custom";
            return (
              <article
                key={key}
                className={`flex flex-col p-7 border rounded-[4px] rv ${
                  dark
                    ? "bg-navy border-navy text-ivory"
                    : "bg-panel border-navy/26"
                }`}
              >
                <span
                  className={`font-sans text-[13px] leading-none tracking-[0.1em] mb-[22px] ${
                    dark ? "text-ivory/74" : "text-navy/56"
                  }`}
                >
                  {t(`cards.${key}.no`)}
                </span>
                <h3 className={h3Cls(locale, dark)}>
                  {t(`cards.${key}.title`)}
                </h3>
                <p
                  className={`mt-[10px] text-[15.5px] ${
                    dark ? "text-ivory/74" : "text-navy/74"
                  }`}
                >
                  {t(`cards.${key}.body`)}
                </p>

                <dl
                  className={`grid grid-cols-1 gap-3 my-[26px] mb-6 pt-[18px] border-t ${
                    dark ? "border-ivory/20" : "border-navy/14"
                  }`}
                >
                  <div>
                    <dt
                      className={`mb-1 ${
                        locale === "ar"
                          ? "font-arabic font-medium text-[13px] leading-[1.5]"
                          : "font-sans font-normal text-[11.5px] leading-[1.3] tracking-[0.1em] uppercase"
                      } ${dark ? "text-ivory/74" : "text-navy/56"}`}
                    >
                      {t("readyInLabel")}
                    </dt>
                    <dd
                      className={`m-0 ${
                        locale === "ar"
                          ? "font-arabic font-semibold text-[16px] leading-[1.5]"
                          : "font-sans font-medium text-[16px] leading-[1.3]"
                      } ${dark ? "text-ivory" : "text-navy"}`}
                    >
                      {t(`cards.${key}.readyIn`)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-auto flex flex-wrap items-center gap-x-[18px] gap-y-[10px]">
                  <PickQuoteButton
                    preset={key}
                    className={`inline-flex items-center justify-center min-h-[40px] px-[14px] rounded-[4px] border-[1.5px] font-semibold text-[15px] leading-[1.1] no-underline whitespace-nowrap transition-colors ${
                      dark
                        ? "border-ivory text-ivory hover:bg-ivory hover:text-navy"
                        : "border-navy text-navy hover:bg-navy hover:text-ivory"
                    }`}
                  >
                    {t("quoteCta")}
                  </PickQuoteButton>
                  <Link
                    href="/showroom"
                    className={`group inline-flex items-center gap-2 font-medium underline underline-offset-[5px] decoration-[1.5px] hover:decoration-orange ${
                      dark ? "decoration-ivory/40" : "decoration-navy/26"
                    }`}
                  >
                    {t("seeProducts")}{" "}
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 group-hover:translate-x-[3px] rtl:-scale-x-100 rtl:group-hover:translate-x-[-3px]"
                    >
                      →
                    </span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export async function ProofAndNest({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });

  return (
    <>
      <section
        id="proof"
        className="grid grid-cols-2 max-[900px]:grid-cols-1 min-h-[min(100svh,980px)] max-[900px]:min-h-0 items-stretch border-t border-navy/14"
      >
        <figure className="m-0 relative overflow-hidden bg-beige min-h-[520px] max-[900px]:min-h-0 max-[900px]:aspect-[16/10] order-2 max-[900px]:order-none">
          <img
            src="/assets/img/qaalp-nested_1600.webp"
            srcSet="/assets/img/qaalp-nested_960.webp 960w, /assets/img/qaalp-nested_1600.webp 1600w"
            sizes="(max-width:900px) 100vw, 50vw"
            width={1600}
            height={905}
            alt={t("proof.imgAlt")}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </figure>
        <div className="self-center px-[var(--gut)] py-[clamp(48px,7vw,112px)] max-[900px]:pt-10 max-[900px]:pb-16 max-w-[680px] max-[900px]:max-w-none rv">
          <p className={labelCls(locale)}>{t("proof.label")}</p>
          <h2 className={h2Cls(locale)}>{t("proof.heading")}</h2>
          <div className="grid grid-cols-2 max-[760px]:grid-cols-1 gap-x-8 gap-y-7 mt-9">
            {(["0", "1", "2", "3"] as const).map((idx) => (
              <div key={idx}>
                <b
                  className={`block mb-1.5 ${
                    locale === "ar"
                      ? "font-arabic font-semibold text-[17px] leading-[1.5]"
                      : "font-sans font-medium text-[17px] leading-[1.3]"
                  }`}
                >
                  {t(`proof.items.${idx}.title`)}
                </b>
                <p className="text-[15px] text-navy/74">
                  {t(`proof.items.${idx}.body`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="nest"
        className="qaalp-hero relative overflow-hidden bg-film-bg max-[900px]:flex max-[900px]:flex-col max-[900px]:bg-ivory"
      >
        <FilmPlayer
          id="boxinbox"
          src720="/assets/video/qaalp-film-nest-720.mp4"
          src480="/assets/video/qaalp-film-nest-480.mp4"
          poster="/assets/video/qaalp-film-nest-first.jpg"
          ariaLabel={t("nest.videoAria")}
        />
        <div className="qaalp-hero-wash absolute inset-0 flex items-center pb-0 pointer-events-none max-[900px]:relative max-[900px]:inset-auto max-[900px]:block max-[900px]:pt-[26px] max-[900px]:pb-10">
          <div className="w-full px-[var(--gut)]">
            <div className="max-w-[min(560px,40vw)] max-[900px]:max-w-none pointer-events-auto">
              <p className={labelCls(locale)}>{t("nest.label")}</p>
              <h2 className={`${h2Cls(locale)} mb-[14px]`}>
                {t("nest.heading")}
              </h2>
              <p className="mt-5 text-[clamp(17px,1.35vw,19.5px)] leading-[1.6] rtl:leading-[1.85] text-navy max-[900px]:text-navy/74 max-w-[56ch]">
                {t("nest.lead")}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export async function PizzaBurgerSplit({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home.pizza" });

  return (
    <section
      id="pizza"
      className="grid grid-cols-2 max-[900px]:grid-cols-1 min-h-[min(100svh,980px)] max-[900px]:min-h-0 items-stretch border-t border-navy/14"
    >
      <figure className="m-0 relative overflow-hidden bg-beige min-h-[520px] max-[900px]:min-h-0 max-[900px]:aspect-[16/10]">
        <img
          src="/assets/img/qaalp-pizza-burger_1600.webp"
          srcSet="/assets/img/qaalp-pizza-burger_960.webp 960w, /assets/img/qaalp-pizza-burger_1600.webp 1600w"
          sizes="(max-width:900px) 100vw, 50vw"
          width={1600}
          height={905}
          alt={t("imgAlt")}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </figure>
      <div className="self-center px-[var(--gut)] py-[clamp(48px,7vw,112px)] max-[900px]:pt-10 max-[900px]:pb-16 max-w-[680px] max-[900px]:max-w-none rv">
        <p className={labelCls(locale)}>{t("label")}</p>
        <h2 className={h2Cls(locale)}>{t("heading")}</h2>
        <p className="mt-4 text-[clamp(17px,1.35vw,19.5px)] leading-[1.6] rtl:leading-[1.85] text-navy/74 max-w-[56ch]">
          {t("lead")}
        </p>

        <ul className="my-[26px] mb-[30px] p-0 list-none border-t border-navy/14">
          {(["0", "1", "2"] as const).map((idx) => (
            <li
              key={idx}
              className="flex justify-between gap-4 py-[13px] border-b border-navy/14 text-[15.5px] text-navy/74"
            >
              <b className="font-medium text-navy">
                {t(`bullets.${idx}.title`)}
              </b>
              <span>{t(`bullets.${idx}.text`)}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <PickQuoteButton
            preset="pizza"
            className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 rounded-[4px] border-[1.5px] border-navy bg-navy text-ivory font-semibold text-[16px] leading-[1.1] no-underline whitespace-nowrap transition-colors hover:bg-navy-deep"
          >
            {t("quoteCta")}
          </PickQuoteButton>
          <Link href="/showroom#p-pizza" className={linkCls}>
            {t("wallLink")}{" "}
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-[3px] rtl:-scale-x-100 rtl:group-hover:translate-x-[-3px]"
            >
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export async function FaqAndTalk({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "home" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <>
      <section className="py-[clamp(80px,11vw,150px)] has-cut" id="faq">
        <div className="wrap">
          <div className="max-w-[760px] mb-[clamp(36px,5vw,64px)] rv">
            <p className={labelCls(locale)}>{t("faq.label")}</p>
            <h2 className={h2Cls(locale)}>{t("faq.heading")}</h2>
          </div>

          <div className="qaalp-faq max-w-[860px]">
            {(["0", "1", "2", "3", "4", "5"] as const).map((idx, i) => (
              <details
                key={idx}
                className={`border-b border-navy/14 ${
                  i === 0 ? "border-t border-t-navy" : ""
                }`}
              >
                <summary
                  className={`flex justify-between items-center gap-5 py-[22px] cursor-pointer list-none ${
                    locale === "ar"
                      ? "font-arabic font-semibold text-[18px] leading-[1.6]"
                      : "font-sans font-medium text-[19px] leading-[1.35]"
                  }`}
                >
                  {t(`faq.items.${idx}.q`)}
                </summary>
                <p className="pb-6 max-w-[66ch] text-navy/74">
                  {t(`faq.items.${idx}.a`)}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section
        className="py-[clamp(80px,11vw,150px)] relative overflow-hidden bg-navy text-ivory"
        id="talk"
      >
        <div className="wrap relative z-[1]">
          <div className="max-w-[720px]">
            <p className={labelCls(locale, true)}>{t("talk.label")}</p>
            <h2 className={h2Cls(locale, true)}>{t("talk.heading")}</h2>
            <p className="mt-4 mb-7 text-ivory/86 max-w-[52ch]">
              {t("talk.body")}
            </p>
            <WhatsAppLink
              placement="final"
              message={tCommon("waGeneric")}
              className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-6 rounded-[4px] border-[1.5px] border-orange bg-orange text-white font-bold text-[19px] leading-[1.1] no-underline whitespace-nowrap transition-colors hover:bg-orange-hover hover:border-orange-hover"
            >
              <WhatsAppIcon />
              <span>{t("talk.waCta")}</span>
            </WhatsAppLink>
          </div>
        </div>
      </section>
    </>
  );
}
