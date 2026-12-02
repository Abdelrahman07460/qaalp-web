"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { CheckIcon, WhatsAppIcon } from "@/components/shared/Icons";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import { useQuote } from "@/components/home/QuoteContext";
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

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function posToOrders(p: number): number {
  const v = 20 * Math.pow(500, p / 1000);
  const st = v < 200 ? 10 : v < 1000 ? 25 : v < 3000 ? 50 : 100;
  return Math.round(v / st) * st;
}

function ordersToPos(o: number): number {
  return Math.round(
    (1000 * Math.log(clamp(o, 20, 10000) / 20)) / Math.log(500),
  );
}

function formatOrders(n: number): string {
  const v = Math.round(n * 10) / 10;
  return v.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

export function QuoteCalculator({ locale }: { locale: Locale }) {
  const t = useTranslations("home.quote");
  const {
    state,
    setSeg,
    setMethod,
    setFinish,
    toggleItem,
    setOrders,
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

  const labelCls =
    locale === "ar"
      ? "block p-0 mb-[10px] font-arabic font-semibold text-[14px] leading-[1.5] text-navy/74"
      : "block p-0 mb-[10px] font-sans font-normal text-[12.5px] leading-[1.3] tracking-[0.1em] uppercase text-navy/74";

  const optBase =
    "relative flex items-center justify-center min-h-[46px] px-[10px] py-2 rounded-[4px] text-center cursor-pointer transition-colors duration-200 focus-within:outline-2 focus-within:outline-orange focus-within:outline-offset-1";

  return (
    <section
      className="py-[clamp(80px,11vw,150px)] border-t border-navy/14"
      id="quote"
    >
      <div className="wrap">
        <div className="max-w-[760px] mb-[clamp(36px,5vw,64px)] rv">
          <p
            className={
              locale === "ar"
                ? "block m-0 mb-[14px] font-arabic font-semibold text-[14px] leading-[1.5] text-navy/74"
                : "block m-0 mb-[14px] font-sans font-normal text-[12.5px] leading-[1.3] tracking-[0.1em] uppercase text-navy/74"
            }
          >
            {t("label")}
          </p>
          <h2
            className={
              locale === "ar"
                ? "m-0 text-navy text-balance font-arabic font-semibold text-[clamp(28px,3.4vw,46px)] leading-[1.5]"
                : "m-0 text-navy text-balance font-sans font-medium text-[clamp(30px,3.8vw,52px)] leading-[1.1] tracking-[-0.015em]"
            }
          >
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
              <div className="grid grid-flow-col auto-cols-[minmax(0,1fr)] gap-1 p-1 bg-beige rounded-[6px]">
                {(
                  ["fashion", "food"] as const satisfies readonly Segment[]
                ).map((seg) => {
                  const on = state.seg === seg;
                  return (
                    <label
                      key={seg}
                      className={`${optBase} ${
                        locale === "ar"
                          ? "font-arabic text-[15px] leading-[1.4]"
                          : "font-sans text-[15px] leading-[1.2]"
                      } ${
                        on
                          ? "bg-navy text-ivory font-medium"
                          : "text-navy/74 font-normal rtl:font-medium"
                      }`}
                    >
                      <input
                        type="radio"
                        name="seg"
                        value={seg}
                        checked={on}
                        onChange={() => {
                          setSeg(seg);
                          scheduleTrack(state.method);
                        }}
                        className="absolute inset-0 m-0 opacity-0 cursor-pointer"
                      />
                      <span>{t(`seg.${seg}`)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Method */}
            <fieldset className="border-0 m-0 mb-6 p-0 min-w-0">
              <legend className={labelCls}>{t("methodLegend")}</legend>
              <div className="grid grid-flow-col auto-cols-[minmax(0,1fr)] gap-1 p-1 bg-beige rounded-[6px]">
                {(
                  [
                    "stock",
                    "print",
                    "custom",
                  ] as const satisfies readonly BrandingMethod[]
                ).map((m) => {
                  const on = state.method === m;
                  return (
                    <label
                      key={m}
                      className={`${optBase} ${
                        locale === "ar"
                          ? "font-arabic text-[15px] leading-[1.4]"
                          : "font-sans text-[15px] leading-[1.2]"
                      } ${
                        on
                          ? "bg-navy text-ivory font-medium"
                          : "text-navy/74 font-normal rtl:font-medium"
                      }`}
                    >
                      <input
                        type="radio"
                        name="method"
                        value={m}
                        checked={on}
                        onChange={() => {
                          setMethod(m);
                          scheduleTrack(m);
                        }}
                        className="absolute inset-0 m-0 opacity-0 cursor-pointer"
                      />
                      <span>{t(`method.${m}`)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Finish */}
            <fieldset className="border-0 m-0 mb-6 p-0 min-w-0">
              <legend className={labelCls}>{t("finishLegend")}</legend>
              {state.method === "stock" ? (
                <p className="mt-[10px] text-[14px] text-navy/74">
                  {t("stockNote")}
                </p>
              ) : (
                <div className="grid grid-flow-col auto-cols-[minmax(0,1fr)] gap-1 p-1 bg-beige rounded-[6px]">
                  {finishOptions.map((fin) => {
                    const on =
                      state.method === "print"
                        ? state.finish.print === fin
                        : state.finish.custom === fin;
                    return (
                      <label
                        key={fin}
                        className={`${optBase} ${
                          locale === "ar"
                            ? "font-arabic text-[15px] leading-[1.4]"
                            : "font-sans text-[15px] leading-[1.2]"
                        } ${
                          on
                            ? "bg-navy text-ivory font-medium"
                            : "text-navy/74 font-normal rtl:font-medium"
                        }`}
                      >
                        <input
                          type="radio"
                          name="finish"
                          value={fin}
                          checked={on}
                          onChange={() => {
                            setFinish(fin);
                            scheduleTrack(state.method);
                          }}
                          className="absolute inset-0 m-0 opacity-0 cursor-pointer"
                        />
                        <span>{t(`finish.${fin}`)}</span>
                      </label>
                    );
                  })}
                </div>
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
                max={1000}
                step={1}
                value={ordersToPos(state.orders)}
                onChange={(e) => {
                  setOrders(posToOrders(Number(e.target.value)));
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
                    {(
                      [
                        "2w",
                        "4w",
                        "once",
                      ] as const satisfies readonly RestockSchedule[]
                    ).map((r) => (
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
            <p
              className={
                locale === "ar"
                  ? "block m-0 mb-[14px] font-arabic font-semibold text-[14px] leading-[1.5] text-ivory/72"
                  : "block m-0 mb-[14px] font-sans font-normal text-[12.5px] leading-[1.3] tracking-[0.1em] uppercase text-ivory/72"
              }
            >
              {t("slipLabel")}
            </p>
            <dl className="mt-2 mb-0 grid grid-cols-[auto_1fr] gap-x-[18px] border-t border-ivory/18">
              <div className="contents">
                <dt className="m-0 py-3 border-b border-ivory/18 text-[15px] text-ivory/74">
                  {t("slipRows.seg")}
                </dt>
                <dd className="m-0 py-3 border-b border-ivory/18 text-[15px] text-end font-medium tabular-nums break-words">
                  {t(`seg.${state.seg}`)}
                </dd>
              </div>
              <div className="contents">
                <dt className="m-0 py-3 border-b border-ivory/18 text-[15px] text-ivory/74">
                  {t("slipRows.method")}
                </dt>
                <dd className="m-0 py-3 border-b border-ivory/18 text-[15px] text-end font-medium tabular-nums break-words">
                  {methodText}
                </dd>
              </div>
              <div className="contents">
                <dt className="m-0 py-3 border-b border-ivory/18 text-[15px] text-ivory/74">
                  {t("slipRows.items")}
                </dt>
                <dd className="m-0 py-3 border-b border-ivory/18 text-[15px] text-end font-medium tabular-nums break-words">
                  {noneSelected ? "—" : itemsText}
                </dd>
              </div>
              <div className="contents">
                <dt className="m-0 py-3 border-b border-ivory/18 text-[15px] text-ivory/74">
                  {t("slipRows.orders")}
                </dt>
                <dd className="m-0 py-3 border-b border-ivory/18 text-[15px] text-end font-medium tabular-nums break-words">
                  {ordersFormatted}
                </dd>
              </div>
              <div className="contents">
                <dt className="m-0 py-3 border-b border-ivory/18 text-[15px] text-ivory/74">
                  {t("slipRows.ship")}
                </dt>
                <dd className="m-0 py-3 border-b border-ivory/18 text-[15px] text-end font-medium tabular-nums break-words">
                  {t(`ship.${state.ship}`)}
                </dd>
              </div>
              <div className="contents">
                <dt className="m-0 py-3 border-b border-ivory/18 text-[15px] text-ivory/74">
                  {t("slipRows.restock")}
                </dt>
                <dd className="m-0 py-3 border-b border-ivory/18 text-[15px] text-end font-medium tabular-nums break-words">
                  {t(`restock.${state.restock}`)}
                </dd>
              </div>
              <div className="contents">
                <dt className="m-0 py-3 border-b border-ivory/18 text-[15px] text-ivory/74">
                  {t("slipRows.lead")}
                </dt>
                <dd className="m-0 py-3 border-b border-ivory/18 text-[15px] text-end font-medium tabular-nums break-words">
                  {t(`leadTime.${state.method}`)}
                </dd>
              </div>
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
              extraTrackParams={{ segment: state.seg, items: pickedIds.length }}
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
