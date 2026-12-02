"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { CheckIcon, WhatsAppIcon } from "@/components/shared/Icons";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { useQuote } from "@/components/home/QuoteContext";
import { SegmentedGroup } from "@/components/ui/SegmentedGroup";
import { eyebrowCls, h2Cls, legendCls } from "@/components/ui/typography";
import {
  SITE_CONFIG,
  type BrandingMethod,
  type FinishOption,
  type RestockSchedule,
  type Segment,
  type ShipDestination,
} from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { track } from "@/lib/analytics";
import { formatOrders, SLIDER_MAX } from "@/lib/quote";

const SEGMENTS = ["fashion", "food"] as const satisfies readonly Segment[];
const METHODS = [
  "stock",
  "print",
  "custom",
] as const satisfies readonly BrandingMethod[];
const RESTOCKS = [
  "2w",
  "4w",
  "once",
] as const satisfies readonly RestockSchedule[];

function SlipRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="contents">
      <dt className="m-0 py-3 border-b border-ivory/18 text-[15px] text-ivory/74">
        {label}
      </dt>
      <dd className="m-0 py-3 border-b border-ivory/18 text-[15px] text-end font-medium tabular-nums break-words">
        {value}
      </dd>
    </div>
  );
}

export function QuoteCalculator({ locale }: { locale: Locale }) {
  const t = useTranslations("home.quote");
  const {
    state,
    setSeg,
    setMethod,
    setFinish,
    toggleItem,
    setOrdersPos,
    setShip,
    setRestock,
  } = useQuote();

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  function scheduleTrack(method: BrandingMethod) {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      track("calc_change", { method });
    }, 1500);
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const currentItems = SITE_CONFIG.items[state.seg];
  const pickedIds = currentItems
    .filter((it) => state.items[state.seg][it.id])
    .map((it) => it.id);

  const noneSelected = pickedIds.length === 0;
  const finishOptions: readonly FinishOption[] =
    state.method === "print"
      ? ["c1", "c2"]
      : state.method === "custom"
        ? ["print", "foil", "deboss"]
        : [];

  const shipOptions: readonly ShipDestination[] =
    state.seg === "fashion" ? ["cairo", "egypt", "ksa"] : ["cairo", "egypt"];

  const methodText =
    state.method === "stock"
      ? t("method.stock")
      : `${t(`method.${state.method}`)} · ${t(`finish.${state.finish[state.method]}`)}`;

  const itemsText = pickedIds
    .map((id) => t(`item.${id}`))
    .join(locale === "ar" ? "، " : ", ");

  const ordersFormatted = formatOrders(state.orders);

  const waMessage = noneSelected
    ? t("waGeneric")
    : t("waTemplate", {
        seg: t(`seg.${state.seg}`),
        method: methodText,
        orders: ordersFormatted,
        items: itemsText,
        ship: t(`ship.${state.ship}`),
        restock: t(`restock.${state.restock}`),
      });

  const labelCls = legendCls(locale);

  return (
    <section
      className="py-[clamp(80px,11vw,150px)] border-t border-navy/14"
      id="quote"
    >
      <div className="wrap">
        <div className="max-w-[760px] mb-[clamp(36px,5vw,64px)] rv">
          <p className={eyebrowCls(locale)}>
            {t("label")}
          </p>
          <h2 className={h2Cls(locale)}>
            {t("heading")}
          </h2>
          <p className="mt-4 text-[clamp(17px,1.35vw,19.5px)] leading-[1.6] rtl:leading-[1.85] text-navy/74 max-w-[56ch]">
            {t("lead")}
          </p>
        </div>

        <form
          id="calc"
          action="#quote"
          onSubmit={(e) => e.preventDefault()}
          className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-[clamp(24px,4vw,56px)] items-start max-[900px]:grid-cols-1"
        >
          <div>
            {/* Segment */}
            <fieldset className="border-0 m-0 mb-6 p-0 min-w-0">
              <legend className={labelCls}>{t("segLegend")}</legend>
              <SegmentedGroup
                name="seg"
                locale={locale}
                value={state.seg}
                options={SEGMENTS.map((seg) => ({
                  value: seg,
                  label: t(`seg.${seg}`),
                }))}
                onChange={(seg) => {
                  setSeg(seg);
                  scheduleTrack(state.method);
                }}
              />
            </fieldset>

            {/* Method */}
            <fieldset className="border-0 m-0 mb-6 p-0 min-w-0">
              <legend className={labelCls}>{t("methodLegend")}</legend>
              <SegmentedGroup
                name="method"
                locale={locale}
                value={state.method}
                options={METHODS.map((m) => ({
                  value: m,
                  label: t(`method.${m}`),
                }))}
                onChange={(m) => {
                  setMethod(m);
                  scheduleTrack(m);
                }}
              />
            </fieldset>

            {/* Finish */}
            <fieldset className="border-0 m-0 mb-6 p-0 min-w-0">
              <legend className={labelCls}>{t("finishLegend")}</legend>
              {state.method === "stock" ? (
                <p className="mt-[10px] text-[14px] text-navy/74">
                  {t("stockNote")}
                </p>
              ) : (
                <SegmentedGroup
                  name="finish"
                  locale={locale}
                  value={
                    state.method === "print"
                      ? state.finish.print
                      : state.finish.custom
                  }
                  options={finishOptions.map((fin) => ({
                    value: fin,
                    label: t(`finish.${fin}`),
                  }))}
                  onChange={(fin) => {
                    setFinish(fin);
                    scheduleTrack(state.method);
                  }}
                />
              )}
            </fieldset>

            {/* Items */}
            <fieldset className="border-0 m-0 mb-6 p-0 min-w-0">
              <legend className={labelCls}>{t("itemsLegend")}</legend>
              <div className="grid grid-cols-2 gap-2">
                {currentItems.map((it) => {
                  const checked = Boolean(state.items[state.seg][it.id]);
                  return (
                    <label
                      key={it.id}
                      className={`flex items-center gap-[10px] min-h-[48px] px-[14px] py-2 border-[1.5px] rounded-[4px] cursor-pointer text-[15px] transition-colors duration-200 focus-within:outline-2 focus-within:outline-orange focus-within:outline-offset-1 ${
                        checked
                          ? "border-navy text-navy bg-panel"
                          : "border-navy/26 text-navy/74"
                      }`}
                    >
                      <input
                        type="checkbox"
                        value={it.id}
                        checked={checked}
                        onChange={(e) => {
                          toggleItem(it.id, e.target.checked);
                          scheduleTrack(state.method);
                        }}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`flex-none w-[18px] h-[18px] rounded-[3px] border-[1.5px] grid place-items-center transition-colors ${
                          checked
                            ? "bg-navy border-navy text-ivory"
                            : "border-navy/56 bg-transparent"
                        }`}
                      >
                        {checked ? <CheckIcon className="w-3 h-3" /> : null}
                      </span>
                      <span>{t(`item.${it.id}`)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Orders slider */}
            <div className="m-0 mb-6 p-0 min-w-0">
              <div className="flex justify-between items-baseline">
                <label className={labelCls} htmlFor="orders">
                  {t("ordersLabel")}
                </label>
                <output
                  id="ordersOut"
                  htmlFor="orders"
                  className="font-medium text-[18px] leading-none tabular-nums"
                >
                  {ordersFormatted}
                </output>
              </div>
              <input
                type="range"
                id="orders"
                min={0}
                max={SLIDER_MAX}
                step={1}
                value={state.ordersPos}
                onChange={(e) => {
                  setOrdersPos(Number(e.target.value));
                  scheduleTrack(state.method);
                }}
                className="qaalp-range"
              />
            </div>

            {/* Destination & Restock */}
            <div className="grid grid-cols-2 max-[760px]:grid-cols-1 gap-3 m-0 mb-6 p-0 min-w-0">
              <div>
                <label className={labelCls} htmlFor="ship">
                  {t("shipLabel")}
                </label>
                <div className="relative">
                  <select
                    id="ship"
                    value={state.ship}
                    onChange={(e) => {
                      setShip(e.target.value as ShipDestination);
                      scheduleTrack(state.method);
                    }}
                    className={`w-full h-[48px] ps-[14px] pe-[36px] border-[1.5px] border-navy/26 rounded-[4px] bg-ivory appearance-none cursor-pointer ${
                      locale === "ar"
                        ? "font-arabic font-medium text-[15px]"
                        : "font-sans font-normal text-[15px]"
                    }`}
                  >
                    {shipOptions.map((dest) => (
                      <option key={dest} value={dest}>
                        {t(`ship.${dest}`)}
                      </option>
                    ))}
                  </select>
                  <svg
                    viewBox="0 0 12 12"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-3 h-3 text-navy pointer-events-none absolute end-[14px] top-1/2 -translate-y-1/2"
                  >
                    <path d="M2.5 4.5l3.5 3.5 3.5-3.5" />
                  </svg>
                </div>
              </div>

              <div>
                <label className={labelCls} htmlFor="restock">
                  {t("restockLabel")}
                </label>
                <div className="relative">
                  <select
                    id="restock"
                    value={state.restock}
                    onChange={(e) => {
                      setRestock(e.target.value as RestockSchedule);
                      scheduleTrack(state.method);
                    }}
                    className={`w-full h-[48px] ps-[14px] pe-[36px] border-[1.5px] border-navy/26 rounded-[4px] bg-ivory appearance-none cursor-pointer ${
                      locale === "ar"
                        ? "font-arabic font-medium text-[15px]"
                        : "font-sans font-normal text-[15px]"
                    }`}
                  >
                    {RESTOCKS.map((r) => (
                      <option key={r} value={r}>
                        {t(`restock.${r}`)}
                      </option>
                    ))}
                  </select>
                  <svg
                    viewBox="0 0 12 12"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-3 h-3 text-navy pointer-events-none absolute end-[14px] top-1/2 -translate-y-1/2"
                  >
                    <path d="M2.5 4.5l3.5 3.5 3.5-3.5" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Summary slip */}
          <aside
            aria-live="polite"
            className="sticky top-[calc(var(--nav-h)+20px)] max-[900px]:static p-7 rounded-[4px] bg-navy text-ivory"
          >
            <p className={eyebrowCls(locale, true)}>
              {t("slipLabel")}
            </p>
            <dl className="mt-2 mb-0 grid grid-cols-[auto_1fr] gap-x-[18px] border-t border-ivory/18">
              <SlipRow label={t("slipRows.seg")} value={t(`seg.${state.seg}`)} />
              <SlipRow label={t("slipRows.method")} value={methodText} />
              <SlipRow
                label={t("slipRows.items")}
                value={noneSelected ? "—" : itemsText}
              />
              <SlipRow label={t("slipRows.orders")} value={ordersFormatted} />
              <SlipRow label={t("slipRows.ship")} value={t(`ship.${state.ship}`)} />
              <SlipRow
                label={t("slipRows.restock")}
                value={t(`restock.${state.restock}`)}
              />
              <SlipRow
                label={t("slipRows.lead")}
                value={t(`leadTime.${state.method}`)}
              />
            </dl>

            <p
              className={
                noneSelected
                  ? "my-4 mb-5 text-[14px] text-ivory/86"
                  : "mt-3 mb-0"
              }
            >
              {noneSelected ? t("none") : ""}
            </p>

            <WhatsAppLink
              id="calcWa"
              placement="calc"
              eventName="generate_lead"
              pixelEvent="Lead"
              extraTrackParams={{
                method: "whatsapp",
                segment: state.seg,
                items: pickedIds.length,
              }}
              message={waMessage}
              openInNewTab
              className="w-full inline-flex items-center justify-center gap-2.5 min-h-[56px] px-6 py-2 rounded-[4px] border-[1.5px] border-orange bg-orange text-white font-bold text-[19px] leading-[1.2] no-underline whitespace-normal text-center transition-colors hover:bg-orange-hover hover:border-orange-hover"
            >
              <WhatsAppIcon />
              <span>{t("waCta")}</span>
            </WhatsAppLink>

            <p className="mt-[14px] text-[12.5px] text-ivory/62">{t("fine")}</p>
          </aside>
        </form>
      </div>
    </section>
  );
}
