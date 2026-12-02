import type { Locale } from "@/i18n/routing";

/*
 * Shared type styles for both languages. English uses Sora, Arabic uses Noto Kufi Arabic with
 * larger line heights and no letter-spacing or uppercase (same rules as the original qaalp.css).
 * Keep every heading and label on these helpers so the two languages stay in step.
 */

/** Small caps label above a heading. */
export function eyebrowCls(locale: Locale, light = false): string {
  const color = light ? "text-ivory/74" : "text-navy/74";
  return locale === "ar"
    ? `block m-0 mb-[14px] font-arabic font-semibold text-[14px] leading-[1.5] ${color}`
    : `block m-0 mb-[14px] font-sans font-normal text-[12.5px] leading-[1.3] tracking-[0.1em] uppercase ${color}`;
}

/** Section heading (h2) and page title (h1 on simple pages). */
export function h2Cls(locale: Locale, light = false): string {
  const color = light ? "text-ivory" : "text-navy";
  return locale === "ar"
    ? `m-0 text-balance font-arabic font-semibold text-[clamp(28px,3.4vw,46px)] leading-[1.5] ${color}`
    : `m-0 text-balance font-sans font-medium text-[clamp(30px,3.8vw,52px)] leading-[1.1] tracking-[-0.015em] ${color}`;
}

export const titleCls = h2Cls;

export function h3Cls(locale: Locale, light = false): string {
  const color = light ? "text-ivory" : "text-navy";
  return locale === "ar"
    ? `m-0 text-balance font-arabic font-semibold text-[20px] leading-[1.6] ${color}`
    : `m-0 text-balance font-sans font-medium text-[21px] leading-[1.3] tracking-[-0.005em] ${color}`;
}

/** Legend or label of a form control. */
export function legendCls(locale: Locale): string {
  return locale === "ar"
    ? "block p-0 mb-[10px] font-arabic font-semibold text-[14px] leading-[1.5] text-navy/74"
    : "block p-0 mb-[10px] font-sans font-normal text-[12.5px] leading-[1.3] tracking-[0.1em] uppercase text-navy/74";
}

/** Underlined text link with an arrow. */
export const linkCls =
  "group inline-flex items-center gap-2 font-medium underline decoration-navy/26 underline-offset-[5px] decoration-[1.5px] hover:decoration-orange";
