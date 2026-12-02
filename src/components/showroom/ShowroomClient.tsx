"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  BrandWordmark,
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  PlusIcon,
  UndoIcon,
  UploadIcon,
  WhatsAppIcon,
} from "@/components/shared/Icons";
import { WhatsAppLink } from "@/components/shared/WhatsAppLink";
import {
  SHOWROOM_AISLES,
  SHOWROOM_PRODUCTS,
  type AisleCategory,
  type ShowroomProductId,
} from "@/data/showroom";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { track } from "@/lib/analytics";
import { processLogoFile } from "@/lib/logo-processor";

const LIST_STORAGE_KEY = "qaalp_list";
const DEFAULT_LOGO = "url(/assets/showroom/qaalp-mark.svg)";
const DEFAULT_LAR = "1.217";
const PRODUCT_ORDER = SHOWROOM_PRODUCTS.map((p) => p.id);

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

interface BayGeo {
  el: HTMLElement;
  start: number;
  w: number;
  cat: AisleCategory | "";
  img: HTMLImageElement | null;
  loaded: boolean;
}

export function ShowroomClient({ locale }: { locale: Locale }) {
  const t = useTranslations("showroom");
  const rtl = locale === "ar";
  const otherLocale: Locale = rtl ? "en" : "ar";

  const aisleRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const chipRowRef = useRef<HTMLElement | null>(null);
  const snapsRef = useRef<HTMLDivElement | null>(null);
  const listBtnRef = useRef<HTMLButtonElement | null>(null);
  const listCloseRef = useRef<HTMLButtonElement | null>(null);
  const listPanelRef = useRef<HTMLDivElement | null>(null);
  const listUlRef = useRef<HTMLUListElement | null>(null);
  const fileInRef = useRef<HTMLInputElement | null>(null);

  const [activeCat, setActiveCat] = useState<AisleCategory | "">("");
  const [list, setList] = useState<ShowroomProductId[]>([]);
  const [listOpen, setListOpen] = useState(false);
  const [bump, setBump] = useState(false);
  const [liveMsg, setLiveMsg] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [toastOn, setToastOn] = useState(false);
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);
  const [logoLar, setLogoLar] = useState(DEFAULT_LAR);
  const [mine, setMine] = useState(false);
  const [railPop, setRailPop] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore saved list on mount
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(LIST_STORAGE_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      const valid = parsed.filter(
        (id): id is ShowroomProductId =>
          typeof id === "string" &&
          PRODUCT_ORDER.includes(id as ShowroomProductId),
      );
      setList(valid);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const orderedList = useMemo(
    () => PRODUCT_ORDER.filter((id) => list.includes(id)),
    [list],
  );

  const saveList = useCallback((next: ShowroomProductId[]) => {
    try {
      window.sessionStorage.setItem(LIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOn(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastOn(false), 3600);
  }, []);

  const triggerRailPop = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setRailPop(false);
    requestAnimationFrame(() => {
      void railRef.current?.offsetWidth;
      setRailPop(true);
    });
  }, []);

  // Scroll physics & wall walk controller
  const walkRef = useRef<{
    goTo: (
      el: HTMLElement | null,
      smooth: boolean,
      align: "start" | "center",
    ) => void;
  }>({
    goTo: () => {},
  });

  useEffect(() => {
    const aisle = aisleRef.current;
    const stage = stageRef.current;
    const rail = railRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    const chipRow = chipRowRef.current;
    const snaps = snapsRef.current;
    if (!aisle || !stage || !rail || !track || !bar || !snaps) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const bays = Array.from(track.querySelectorAll<HTMLElement>(".bay"));
    const prods = Array.from(track.querySelectorAll<HTMLElement>(".prod"));

    const G = {
      railW: 0,
      trackW: 0,
      max: 0,
      y0: 0,
      pos: [] as BayGeo[],
      w: 0,
      h: 0,
    };

    let cur = 0;
    let want = 0;
    let raf = 0;
    let lastCat: AisleCategory | "" | null = null;

    function startOf(el: HTMLElement) {
      const l = el.offsetLeft;
      const w = el.offsetWidth;
      return rtl ? G.trackW - l - w : l;
    }

    function measure() {
      if (!aisle || !stage || !rail || !track || !snaps) return;
      G.railW = rail.clientWidth;
      G.trackW = track.offsetWidth;
      G.max = Math.max(0, G.trackW - G.railW);
      aisle.style.height = `${stage.offsetHeight + G.max}px`;

      const st = parseFloat(getComputedStyle(stage).top) || 0;
      G.y0 = aisle.getBoundingClientRect().top + window.scrollY - st;

      G.pos = bays.map((b) => {
        const im = b.querySelector<HTMLImageElement>("img");
        return {
          el: b,
          start: startOf(b),
          w: b.offsetWidth,
          cat: (b.getAttribute("data-cat") as AisleCategory | null) ?? "",
          img: im,
          loaded: !im || im.loading === "eager",
        };
      });

      const firstNiche = track.querySelector<HTMLElement>(".niche");
      if (firstNiche) {
        const px = Math.round(firstNiche.offsetWidth);
        prods.forEach((p) => {
          const im = p.querySelector<HTMLImageElement>("img");
          if (im) im.sizes = `${px}px`;
        });
      }

      G.w = window.innerWidth;
      G.h = stage.offsetHeight;

      snaps.textContent = "";
      for (const p of G.pos) {
        const tPos = p.el.classList.contains("sign")
          ? p.start - Math.max(16, G.railW * 0.05)
          : p.start + p.w / 2 - G.railW / 2;
        const marker = document.createElement("i");
        marker.style.top = `${Math.round(clamp(tPos, 0, G.max))}px`;
        marker.style.position = "absolute";
        marker.style.left = "0";
        marker.style.width = "1px";
        marker.style.height = "1px";
        marker.style.scrollSnapAlign = "start";
        snaps.appendChild(marker);
      }
    }

    function sense() {
      const c = cur + G.railW / 2;
      const lo = cur - G.railW * 0.6;
      const hi = cur + G.railW * 2.2;
      let cat: AisleCategory | "" = "";

      for (const p of G.pos) {
        if (p.start <= c && p.start + p.w > c) {
          cat = p.cat;
        }
        if (!p.loaded && p.img && p.start < hi && p.start + p.w > lo) {
          p.img.loading = "eager";
          p.loaded = true;
        }
      }

      if (cat === lastCat) return;
      lastCat = cat;
      setActiveCat(cat);

      if (chipRow && chipRow.scrollWidth > chipRow.clientWidth && cat) {
        const on = chipRow.querySelector<HTMLElement>(`a[data-cat="${cat}"]`);
        if (on) {
          const r = on.getBoundingClientRect();
          const rr = chipRow.getBoundingClientRect();
          if (r.left < rr.left || r.right > rr.right) {
            chipRow.scrollLeft +=
              r.left + r.width / 2 - (rr.left + rr.width / 2);
          }
        }
      }
    }

    function paint() {
      if (!track || !bar) return;
      track.style.transform = `translate3d(${(rtl ? cur : -cur).toFixed(1)}px,0,0)`;
      bar.style.setProperty("--p", G.max ? (cur / G.max).toFixed(4) : "0");
      sense();
    }

    function tick() {
      raf = 0;
      const d = want - cur;
      if (reduced || Math.abs(d) < 0.5) {
        cur = want;
      } else {
        cur += d * 0.2;
        raf = requestAnimationFrame(tick);
      }
      paint();
    }

    function onScroll() {
      want = clamp(window.scrollY - G.y0, 0, G.max);
      if (!raf) raf = requestAnimationFrame(tick);
    }

    function goTo(
      el: HTMLElement | null,
      smooth: boolean,
      align: "start" | "center",
    ) {
      if (!el) return;
      const st = startOf(el);
      const w = el.offsetWidth;
      const p = clamp(
        align === "start"
          ? st - Math.max(16, G.railW * 0.05)
          : st + w / 2 - G.railW / 2,
        0,
        G.max,
      );
      const y = G.y0 + p;
      if (!smooth || reduced) {
        window.scrollTo(0, y);
        want = cur = clamp(window.scrollY - G.y0, 0, G.max);
        paint();
      } else {
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    }

    walkRef.current.goTo = goTo;

    function centreBayIndex(): number {
      const c = cur + G.railW / 2;
      let best = 0;
      let bd = 1e9;
      bays.forEach((b, i) => {
        const d = Math.abs(startOf(b) + b.offsetWidth / 2 - c);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      return best;
    }

    function pinRail() {
      if (!rail || !stage) return;
      if (rail.scrollLeft || rail.scrollTop) {
        rail.scrollLeft = 0;
        rail.scrollTop = 0;
      }
      if (stage.scrollTop) stage.scrollTop = 0;
    }

    function hashTarget(hash: string): HTMLElement | null {
      const h = (hash || "").slice(1);
      const q = new URLSearchParams(window.location.search).get("room");
      const targetId =
        !h && q ? (q === "pizza" ? "p-pizza" : q === "food" ? "food" : "") : h;
      const el =
        targetId && /^[a-z0-9-]+$/.test(targetId)
          ? document.getElementById(targetId)
          : null;
      return el && track?.contains(el) && el.id !== "top" ? el : null;
    }

    function goHash(el: HTMLElement) {
      goTo(el, false, el.classList.contains("sign") ? "start" : "center");
    }

    const onFocusIn = (e: FocusEvent) => {
      const b = (e.target as HTMLElement | null)?.closest?.(
        ".bay",
      ) as HTMLElement | null;
      if (!b || !track.contains(b)) return;
      pinRail();
      const s = startOf(b) - cur;
      if (s < 0 || s + b.offsetWidth > G.railW) {
        goTo(b, false, b.classList.contains("sign") ? "start" : "center");
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !listPanelRef.current?.hidden) {
        setListOpen(false);
        listBtnRef.current?.focus();
        return;
      }
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        !listPanelRef.current?.hidden ||
        (e.target as HTMLElement | null)?.closest?.("input,textarea,select")
      ) {
        return;
      }
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const fwd = (e.key === "ArrowRight") !== rtl;
      const i = centreBayIndex();
      const n = clamp(i + (fwd ? 1 : -1), 0, bays.length - 1);
      if (n !== i) {
        e.preventDefault();
        goTo(
          bays[n],
          true,
          bays[n].classList.contains("sign") ? "start" : "center",
        );
      }
    };

    let rsTimer: ReturnType<typeof setTimeout> | null = null;
    const onResize = () => {
      if (rsTimer) clearTimeout(rsTimer);
      rsTimer = setTimeout(() => {
        if (window.innerWidth === G.w && Math.abs(stage.offsetHeight - G.h) < 2)
          return;
        const keep = cur > 8 ? bays[centreBayIndex()] : null;
        measure();
        if (keep) goTo(keep, false, "center");
        else onScroll();
      }, 140);
    };

    const bootHash = window.location.hash;
    let bootEl = hashTarget(bootHash);
    if (bootEl) {
      history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }

    measure();
    pinRail();
    if (bootEl) {
      goHash(bootEl);
      setTimeout(() => {
        history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search + bootHash,
        );
        bootEl = null;
      }, 0);
    } else {
      want = cur = clamp(window.scrollY - G.y0, 0, G.max);
      paint();
    }

    const onHashChange = () => {
      pinRail();
      const el = hashTarget(window.location.hash);
      if (el) goHash(el);
    };

    const onLoad = () => {
      const keep = bootEl ?? (cur > 8 ? bays[centreBayIndex()] : null);
      measure();
      pinRail();
      if (keep) goHash(keep);
      else onScroll();
      if (bootEl) {
        setTimeout(() => {
          history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search + bootHash,
          );
          bootEl = null;
        }, 0);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    rail.addEventListener("scroll", pinRail);
    stage.addEventListener("scroll", pinRail);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("load", onLoad);

    // When arriving by client-side navigation (Home -> Showroom link) the window "load" event
    // has already fired and will not fire again, so do the post-load measure once ourselves.
    let loadRaf = 0;
    if (document.readyState === "complete") {
      loadRaf = requestAnimationFrame(onLoad);
    }

    document.fonts?.ready?.then(() => {
      measure();
      onScroll();
    });

    return () => {
      if (loadRaf) cancelAnimationFrame(loadRaf);
      if (raf) cancelAnimationFrame(raf);
      if (rsTimer) clearTimeout(rsTimer);
      window.removeEventListener("scroll", onScroll);
      rail.removeEventListener("scroll", pinRail);
      stage.removeEventListener("scroll", pinRail);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("load", onLoad);
    };
  }, [rtl]);

  // Close drawer when clicking outside
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!listOpen) return;
      // composedPath() is captured when the click is dispatched. A row that React removes while
      // handling the click (the remove button) would otherwise look like a click outside the drawer.
      const path = e.composedPath();
      if (
        !(listPanelRef.current && path.includes(listPanelRef.current)) &&
        !(listBtnRef.current && path.includes(listBtnRef.current))
      ) {
        setListOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [listOpen]);

  const toggleProduct = useCallback(
    (id: ShowroomProductId) => {
      const name = t(`products.${id}.name`);
      const adding = !list.includes(id);
      const next = adding ? [...list, id] : list.filter((item) => item !== id);

      setList(next);
      saveList(next);
      setLiveMsg(
        adding
          ? t("plaque.addedLive", { name })
          : t("plaque.removedLive", { name }),
      );

      if (
        adding &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setBump(false);
        requestAnimationFrame(() => {
          void listBtnRef.current?.offsetWidth;
          setBump(true);
        });
      }

      track(adding ? "sr_add" : "sr_remove", { kit: id });
    },
    [list, saveList, t],
  );

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const result = await processLogoFile(file);
      setLogoUrl(`url("${result.dataUrl}")`);
      setLogoLar(result.aspectRatio);
      setMine(true);
      triggerRailPop();
      showToast(t("toast.logoOk"));
      track("logo_try", { room: "aisle" });
    } catch {
      showToast(t("toast.logoBad"));
    }
  };

  const resetLogo = () => {
    setLogoUrl(DEFAULT_LOGO);
    setLogoLar(DEFAULT_LAR);
    setMine(false);
    triggerRailPop();
  };

  const waMessage = useMemo(() => {
    if (!orderedList.length) return t("wa.waGeneric");
    return [
      t("wa.waHead"),
      ...orderedList.map((id) => `• ${t(`products.${id}.name`)}`),
      "",
      mine ? t("wa.waMine") : t("wa.waSend"),
    ].join("\n");
  }, [mine, orderedList, t]);

  const countByAisle = useMemo(() => {
    const counts: Record<AisleCategory, number> = {
      bags: 0,
      food: 0,
      drinks: 0,
      ship: 0,
    };
    for (const p of SHOWROOM_PRODUCTS) counts[p.cat]++;
    return counts;
  }, []);

  const openList = () => {
    setListOpen(true);
    requestAnimationFrame(() => listCloseRef.current?.focus());
  };

  const closeList = (focusTrigger: boolean) => {
    setListOpen(false);
    if (focusTrigger) listBtnRef.current?.focus();
  };

  return (
    <div className="sr-root min-h-screen text-navy">
      {/* Showroom top bar */}
      <header className="fixed z-40 top-0 left-0 right-0 h-[calc(var(--sr-nav-h)+var(--top))] pt-[var(--top)] pe-[max(14px,env(safe-area-inset-right,0px))] ps-[max(14px,env(safe-area-inset-left,0px))] flex items-center justify-between gap-3 bg-[var(--sheet)] border-b border-navy/13 backdrop-blur-[10px] backdrop-saturate-[1.4]">
        <Link
          href="/"
          aria-label={t("homeAria")}
          className="inline-flex items-center gap-[10px] no-underline text-navy"
        >
          <BrandWordmark
            locale={locale}
            decorative
            className="h-[30px] max-[760px]:h-[26px] w-auto block"
          />
          <span
            className={`max-[760px]:hidden text-navy/70 ${
              rtl
                ? "font-arabic font-medium text-[13.5px] leading-none"
                : "font-sans font-medium text-[12.5px] leading-none tracking-[0.02em]"
            }`}
          >
            {t("homeLabel")}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/showroom"
            locale={otherLocale}
            lang={otherLocale}
            hrefLang={otherLocale}
            className={`inline-flex items-center justify-center h-[34px] [@media(pointer:coarse)]:h-[40px] min-w-[44px] px-[10px] border border-navy/26 rounded-[4px] bg-panel text-navy/70 no-underline hover:text-navy hover:border-navy ${
              rtl
                ? "font-sans font-medium text-[12px] leading-none tracking-[0.04em]"
                : "font-arabic font-medium text-[14px] leading-none"
            }`}
          >
            {t("switchLang")}
          </Link>

          <WhatsAppLink
            placement="sr-nav"
            message={t("wa.waGeneric")}
            openInNewTab
            className="inline-flex items-center justify-center gap-2 h-[34px] [@media(pointer:coarse)]:min-h-[40px] px-3 max-[760px]:w-[38px] max-[760px]:px-0 rounded-[4px] border border-navy bg-navy text-panel font-medium text-[13px] leading-none no-underline whitespace-nowrap select-none transition-colors hover:bg-navy-deep hover:text-ivory"
          >
            <WhatsAppIcon className="w-4 h-4 flex-none" />
            <span className="max-[760px]:hidden">{t("talkToSales")}</span>
          </WhatsAppLink>
        </div>
      </header>

      <main id="main" className="pt-[calc(var(--sr-nav-h)+var(--top))]">
        <section
          ref={aisleRef}
          className="relative"
          id="aisle"
          aria-label={t("aisleAria")}
        >
          <div
            ref={stageRef}
            id="stage"
            className="sr-stage sticky top-[calc(var(--sr-nav-h)+var(--top))] h-[calc(100svh-var(--sr-nav-h)-var(--top))] flex flex-col justify-center gap-4 pb-[calc(var(--sr-bar-h)+var(--bot))] overflow-hidden"
          >
            {/* Aisle jump chips */}
            <nav
              ref={chipRowRef}
              id="aisles"
              aria-label={t("chipsAria")}
              className="self-center flex gap-[2px] h-[var(--sr-chips-h)] p-[3px] bg-a1 border border-navy/13 rounded-full max-w-[calc(100%-24px)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-none [@media(max-height:560px)]:hidden"
            >
              {SHOWROOM_AISLES.map((aisle) => {
                const isOn = activeCat === aisle.id;
                return (
                  <a
                    key={aisle.id}
                    href={`#${aisle.id}`}
                    data-cat={aisle.id}
                    aria-current={isOn ? "location" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      walkRef.current.goTo(
                        document.getElementById(aisle.id),
                        true,
                        "start",
                      );
                      history.replaceState(null, "", `#${aisle.id}`);
                      track("sr_aisle", { to: aisle.id });
                    }}
                    className={`inline-flex items-center gap-2 max-[760px]:gap-1.5 px-[14px] max-[760px]:px-[11px] max-[360px]:px-2 rounded-full no-underline whitespace-nowrap transition-colors ${
                      rtl
                        ? "font-arabic font-medium text-[14px] leading-none"
                        : "font-sans font-medium text-[13.5px] leading-none"
                    } ${
                      isOn
                        ? "bg-navy text-ivory"
                        : "text-navy/70 hover:text-navy"
                    }`}
                  >
                    <span className="max-[760px]:hidden">
                      {t(`aisles.${aisle.id}.full`)}
                    </span>
                    <span
                      className="hidden max-[760px]:inline"
                      aria-hidden="true"
                    >
                      {t(`aisles.${aisle.id}.short`)}
                    </span>
                    <b
                      aria-hidden="true"
                      className={`inline-grid place-items-center min-w-[20px] h-[20px] px-[5px] rounded-full font-sans font-medium text-[11px] leading-none max-[360px]:hidden ${
                        isOn
                          ? "bg-ivory/18 text-ivory"
                          : "bg-navy/8 text-navy/70"
                      }`}
                    >
                      {countByAisle[aisle.id]}
                    </b>
                  </a>
                );
              })}
            </nav>

            {/* The rail & horizontal track */}
            <div
              ref={railRef}
              id="rail"
              className={`sr-rail relative flex-none overflow-hidden ${railPop ? "pop" : ""}`}
              style={
                {
                  "--logo": logoUrl,
                  "--lar": logoLar,
                } as React.CSSProperties
              }
            >
              <div
                ref={trackRef}
                id="track"
                className="flex items-start h-full w-max absolute top-0 start-0 will-change-transform"
              >
                {/* Intro bay */}
                <section
                  className="bay relative flex-none h-full w-[clamp(290px,calc(var(--s)*1.3),92vw)]"
                  id="top"
                  aria-labelledby="h-top"
                >
                  <div className="sr-wall-panel flex flex-col justify-center items-start py-6 px-[clamp(20px,5%,56px)] text-navy">
                    <p
                      className={`m-0 ${
                        rtl
                          ? "font-arabic font-semibold text-[13px] leading-[1.4] text-navy/86"
                          : "font-sans font-medium text-[11.5px] leading-[1.3] tracking-[0.12em] uppercase text-navy/86"
                      }`}
                    >
                      {t("intro.eyebrow")}
                    </p>
                    <h1
                      id="h-top"
                      className={`text-navy text-balance ${
                        rtl
                          ? "mt-[10px] mb-3 font-arabic font-bold text-[clamp(27px,calc(var(--s)*0.078),50px)] leading-[1.45]"
                          : "mt-[10px] mb-3 font-sans font-semibold text-[clamp(28px,calc(var(--s)*0.085),54px)] leading-[1.06] tracking-[-0.03em]"
                      }`}
                    >
                      {t("intro.heading")}
                    </h1>
                    <p className="m-0 max-w-[36ch] text-[clamp(15px,calc(var(--s)*0.026),18px)] leading-[1.5] rtl:leading-[1.8] font-medium text-navy">
                      {t("intro.lede")}
                    </p>
                    <p
                      aria-hidden="true"
                      className={`sr-go inline-flex items-center gap-2 mt-[18px] mb-0 ${
                        rtl
                          ? "font-arabic font-semibold text-[14px] leading-none"
                          : "font-sans font-semibold text-[13px] leading-none tracking-[0.04em]"
                      }`}
                    >
                      <span>{t("intro.go")}</span>
                      <ChevronRightIcon className="w-4 h-4 rtl:-scale-x-100" />
                    </p>
                    <p className="mt-[14px] mb-0 text-[12.5px] leading-[1.45] text-navy/86 max-w-[34ch]">
                      {t("intro.small")}
                    </p>
                  </div>
                </section>

                {/* Aisles + Products */}
                {SHOWROOM_AISLES.map((aisle) => {
                  const aisleProducts = SHOWROOM_PRODUCTS.filter(
                    (p) => p.cat === aisle.id,
                  );
                  return (
                    <div key={aisle.id} className="contents">
                      <section
                        className="bay sign relative flex-none h-full w-[clamp(210px,calc(var(--s)*0.62),76vw)]"
                        id={aisle.id}
                        data-cat={aisle.id}
                        aria-labelledby={`h-${aisle.id}`}
                      >
                        <div className="sr-wall-panel flex flex-col justify-center items-start py-6 px-[clamp(20px,5%,56px)] text-navy">
                          <p className="m-0 font-sans font-semibold text-[13px] leading-none tracking-[0.14em] text-navy/80">
                            {aisle.no}
                          </p>
                          <h2
                            id={`h-${aisle.id}`}
                            className={
                              rtl
                                ? "mt-1.5 mb-1 font-arabic font-bold text-[clamp(24px,calc(var(--s)*0.062),40px)] leading-[1.5]"
                                : "mt-3 mb-2 font-sans font-semibold text-[clamp(26px,calc(var(--s)*0.07),44px)] leading-[1.08] tracking-[-0.025em] text-balance"
                            }
                          >
                            {t(`aisles.${aisle.id}.full`)}
                          </h2>
                          <p
                            className={`m-0 mb-3 pb-3 border-b-[1.5px] border-navy/55 self-stretch ${
                              rtl
                                ? "font-arabic font-semibold text-[13px] leading-[1.3]"
                                : "font-sans font-semibold text-[13px] leading-[1.3] tracking-[0.04em]"
                            }`}
                          >
                            {t(`aisles.${aisle.id}.countLabel`)}
                          </p>
                          <p className="m-0 text-[14.5px] leading-[1.5] rtl:leading-[1.8] font-medium max-w-[26ch]">
                            {t(`aisles.${aisle.id}.line`)}
                          </p>
                        </div>
                      </section>

                      {aisleProducts.map((p) => {
                        const globalIdx = PRODUCT_ORDER.indexOf(p.id) + 1;
                        const numLabel = `${String(globalIdx).padStart(2, "0")} / ${String(
                          SHOWROOM_PRODUCTS.length,
                        ).padStart(2, "0")}`;
                        const pName = t(`products.${p.id}.name`);
                        const inList = list.includes(p.id);

                        return (
                          <article
                            key={p.id}
                            className="bay prod sr-prod relative flex-none h-full"
                            id={`p-${p.id}`}
                            data-cat={p.cat}
                            data-id={p.id}
                            aria-labelledby={`t-${p.id}`}
                          >
                            <div className="niche sr-niche relative overflow-hidden">
                              <img
                                src={`/assets/showroom/qaalp-p-${p.id}_1024.webp`}
                                srcSet={`/assets/showroom/qaalp-p-${p.id}_640.webp 640w, /assets/showroom/qaalp-p-${p.id}_1024.webp 1024w, /assets/showroom/qaalp-p-${p.id}_1600.webp 1600w`}
                                sizes="(max-width:760px) 88vw, 640px"
                                width={1600}
                                height={1600}
                                alt={t(`products.${p.id}.alt`)}
                                loading={p.eager ? "eager" : "lazy"}
                                decoding="async"
                                draggable={false}
                                className="block w-full h-full select-none [-webkit-user-drag:none]"
                              />
                              {p.marks.map((mk, mIdx) => (
                                <span
                                  key={mIdx}
                                  className="sr-mk"
                                  data-ink={mk.ink}
                                  aria-hidden="true"
                                  style={
                                    {
                                      "--x": mk.x,
                                      "--y": mk.y,
                                      "--w": mk.w,
                                      "--h": mk.h,
                                    } as React.CSSProperties
                                  }
                                />
                              ))}
                            </div>

                            <div className="w-[min(calc(var(--s)*0.8),320px)] max-[760px]:w-[min(calc(var(--s)*0.86),320px)] mx-auto mt-3 pt-[11px] px-[13px] pb-3 bg-panel border border-navy/13 rounded-[4px] shadow-[0_1px_2px_rgba(19,36,68,0.05)] [@media(max-height:560px)]:flex [@media(max-height:560px)]:items-center [@media(max-height:560px)]:gap-[10px] [@media(max-height:560px)]:px-[10px] [@media(max-height:560px)]:py-2 [@media(max-height:560px)]:w-[min(var(--s),340px)]">
                              <p className="m-0 font-sans font-medium text-[10.5px] leading-none tracking-[0.08em] text-navy/50 tabular-nums [@media(max-height:560px)]:hidden">
                                <span dir="ltr">{numLabel}</span>
                              </p>
                              <h3
                                id={`t-${p.id}`}
                                className={`mt-1.5 mb-0.5 [@media(max-height:560px)]:flex-1 [@media(max-height:560px)]:m-0 [@media(max-height:560px)]:text-[13.5px] ${
                                  rtl
                                    ? "font-arabic font-bold text-[15px] leading-[1.5]"
                                    : "font-sans font-semibold text-[15px] leading-[1.25] tracking-[-0.01em]"
                                }`}
                              >
                                {pName}
                              </h3>
                              <p
                                className={`m-0 mb-[10px] text-navy/70 [@media(max-height:560px)]:hidden ${
                                  rtl
                                    ? "text-[13px] leading-[1.6]"
                                    : "text-[12.5px] leading-[1.4]"
                                }`}
                              >
                                {t(`products.${p.id}.spec`)}
                              </p>
                              <button
                                type="button"
                                data-id={p.id}
                                aria-pressed={inList}
                                aria-label={t("plaque.addAria", {
                                  name: pName,
                                })}
                                onClick={() => toggleProduct(p.id)}
                                className={`inline-flex items-center h-[34px] [@media(pointer:coarse)]:h-[38px] px-[13px] border rounded-full cursor-pointer transition-colors ${
                                  rtl
                                    ? "font-arabic font-medium text-[13.5px] leading-none"
                                    : "font-sans font-medium text-[13px] leading-none"
                                } ${
                                  inList
                                    ? "bg-navy border-navy text-ivory"
                                    : "bg-panel border-navy/26 text-navy hover:border-navy"
                                }`}
                              >
                                {inList ? (
                                  <span className="inline-flex items-center gap-[7px]">
                                    <CheckIcon className="w-[13px] h-[13px]" />
                                    {t("plaque.onList")}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-[7px]">
                                    <PlusIcon className="w-[13px] h-[13px]" />
                                    {t("plaque.add")}
                                  </span>
                                )}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  );
                })}

                {/* Outro bay */}
                <section
                  className="bay relative flex-none h-full w-[clamp(290px,calc(var(--s)*1.25),92vw)]"
                  id="end"
                  aria-labelledby="h-end"
                >
                  <div className="sr-wall-panel flex flex-col justify-center items-start py-6 px-[clamp(20px,5%,56px)] text-navy">
                    <h2
                      id="h-end"
                      className={`mt-0 mb-[10px] ${
                        rtl
                          ? "font-arabic font-bold text-[clamp(25px,calc(var(--s)*0.068),42px)] leading-[1.5]"
                          : "font-sans font-semibold text-[clamp(26px,calc(var(--s)*0.075),46px)] leading-[1.08] tracking-[-0.025em]"
                      }`}
                    >
                      {t("outro.heading")}
                    </h2>
                    <p className="m-0 max-w-[36ch] text-[clamp(15px,calc(var(--s)*0.026),18px)] leading-[1.5] rtl:leading-[1.8] font-medium text-navy">
                      {t("outro.lede")}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-[18px] gap-y-[10px] mt-[18px]">
                      <WhatsAppLink
                        placement="showroom-end"
                        eventName="generate_lead"
                        pixelEvent="Lead"
                        extraTrackParams={{ kit: String(list.length) }}
                        message={waMessage}
                        openInNewTab
                        className="inline-flex items-center justify-center gap-2 h-[40px] [@media(pointer:coarse)]:min-h-[44px] px-4 rounded-[4px] border border-navy bg-navy text-panel font-medium text-[14px] leading-none no-underline whitespace-nowrap select-none transition-colors hover:bg-navy-deep hover:text-ivory"
                      >
                        <WhatsAppIcon className="w-4 h-4 flex-none" />
                        <span>{t("outro.sendCta")}</span>
                      </WhatsAppLink>
                      <Link
                        href="/#quote"
                        className="inline-flex items-center gap-1.5 font-medium text-[14px] leading-[1.3] text-navy underline-offset-4"
                      >
                        {t("outro.customLink")}{" "}
                        <ChevronRightIcon className="w-[14px] h-[14px] rtl:-scale-x-100" />
                      </Link>
                    </div>
                    <a
                      href="#top"
                      onClick={(e) => {
                        e.preventDefault();
                        history.replaceState(
                          null,
                          "",
                          window.location.pathname + window.location.search,
                        );
                        const reduced = window.matchMedia(
                          "(prefers-reduced-motion: reduce)",
                        ).matches;
                        window.scrollTo({
                          top: 0,
                          behavior: reduced ? "auto" : "smooth",
                        });
                      }}
                      className="inline-flex items-center gap-1.5 font-medium underline-offset-4 mt-4 text-[13px] text-navy/86"
                    >
                      {t("outro.backLink")}
                    </a>
                  </div>
                </section>
              </div>
            </div>
          </div>

          <div
            ref={snapsRef}
            id="snaps"
            aria-hidden="true"
            className="absolute top-0 left-0 w-px h-full pointer-events-none opacity-0"
          />
        </section>

        <footer className="flex flex-wrap justify-center gap-x-[22px] gap-y-[10px] px-4 pt-[26px] pb-[30px] text-[13px] text-navy/70">
          <Link href="/" className="underline-offset-[3px]">
            {t("footer.home")}
          </Link>
          <Link href="/#quote" className="underline-offset-[3px]">
            {t("footer.quote")}
          </Link>
          <Link href="/privacy" className="underline-offset-[3px]">
            {t("footer.privacy")}
          </Link>
          <Link
            href="/showroom"
            locale={otherLocale}
            lang={otherLocale}
            className="underline-offset-[3px]"
          >
            {t("footer.switchLang")}
          </Link>
        </footer>
      </main>

      {/* Bottom sticky bar */}
      <div
        ref={barRef}
        id="bar"
        className="sr-bar fixed z-40 left-0 right-0 bottom-0 pb-[var(--bot)] bg-[var(--sheet)] border-t border-navy/13 backdrop-blur-[10px] backdrop-saturate-[1.4]"
      >
        <div className="max-w-[1240px] h-[var(--sr-bar-h)] mx-auto flex items-center gap-2 max-[760px]:gap-1.5 pe-[max(14px,env(safe-area-inset-right,0px))] ps-[max(14px,env(safe-area-inset-left,0px))]">
          <label className="relative overflow-hidden inline-flex items-center justify-center gap-2 h-[40px] [@media(pointer:coarse)]:min-h-[44px] px-4 max-[760px]:px-3 rounded-[4px] border border-navy bg-navy text-panel font-medium text-[14px] leading-none cursor-pointer whitespace-nowrap select-none transition-colors hover:bg-navy-deep hover:text-ivory focus-within:outline-2 focus-within:outline-orange focus-within:outline-offset-2">
            <UploadIcon />
            <span className="max-[760px]:hidden">{t("bar.logoFull")}</span>
            <span className="hidden max-[760px]:inline">
              {t("bar.logoShort")}
            </span>
            <input
              ref={fileInRef}
              type="file"
              id="logoIn"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              aria-label={t("bar.logoAria")}
              onChange={handleLogoChange}
              className="absolute inset-0 opacity-0 cursor-pointer text-[0px]"
            />
          </label>

          {mine ? (
            <button
              type="button"
              id="logoReset"
              aria-label={t("bar.resetLabel")}
              onClick={resetLogo}
              className="inline-flex items-center gap-1.5 h-[36px] px-3 max-[760px]:w-[36px] max-[760px]:px-0 max-[760px]:justify-center border border-navy/13 rounded-full bg-transparent text-navy font-medium text-[13px] leading-none cursor-pointer hover:border-navy"
            >
              <UndoIcon />
              <span className="max-[760px]:hidden">{t("bar.resetLabel")}</span>
            </button>
          ) : null}

          <span className="flex-1" />

          <button
            ref={listBtnRef}
            type="button"
            id="listBtn"
            aria-expanded={listOpen}
            aria-controls="list"
            onClick={() => (listOpen ? closeList(false) : openList())}
            className={`sr-list-btn inline-flex items-center justify-center gap-2 h-[40px] [@media(pointer:coarse)]:min-h-[44px] px-4 max-[760px]:px-3 rounded-[4px] border border-navy/26 bg-panel text-navy font-medium text-[14px] leading-none cursor-pointer whitespace-nowrap select-none hover:border-navy ${
              orderedList.length > 0 ? "has" : ""
            } ${bump ? "bump" : ""}`}
          >
            <span className="max-[760px]:hidden">{t("bar.listFull")}</span>
            <span className="hidden max-[760px]:inline">
              {t("bar.listShort")}
            </span>
            <b
              id="listN"
              className={`inline-grid place-items-center min-w-[22px] h-[22px] px-1.5 rounded-full font-sans font-semibold text-[12px] leading-none tabular-nums ${
                orderedList.length > 0
                  ? "bg-navy text-ivory"
                  : "bg-a1 text-navy"
              }`}
            >
              {orderedList.length}
            </b>
          </button>

          <WhatsAppLink
            id="send"
            placement="showroom"
            eventName="generate_lead"
            pixelEvent="Lead"
            extraTrackParams={{ kit: String(list.length) }}
            message={waMessage}
            openInNewTab
            className="inline-flex items-center justify-center gap-2 h-[40px] [@media(pointer:coarse)]:min-h-[44px] px-4 max-[760px]:px-3 rounded-[4px] border border-orange bg-orange text-white font-bold text-[14px] leading-none no-underline whitespace-nowrap select-none transition-colors hover:bg-orange-hover hover:border-orange-hover"
          >
            <WhatsAppIcon className="w-4 h-4 flex-none" />
            <span className="max-[760px]:hidden">{t("bar.sendFull")}</span>
            <span className="hidden max-[760px]:inline">
              {t("bar.sendShort")}
            </span>
          </WhatsAppLink>
        </div>
      </div>

      {/* My list drawer */}
      <div
        ref={listPanelRef}
        id="list"
        role="dialog"
        aria-labelledby="listH"
        hidden={!listOpen}
        className={`fixed z-45 bottom-[calc(var(--sr-bar-h)+var(--bot)+10px)] end-[max(14px,env(safe-area-inset-right,0px))] w-[min(380px,calc(100%-28px))] max-h-[min(62svh,540px)] flex-col bg-panel border border-navy/13 rounded-[8px] shadow-[0_30px_60px_rgba(19,36,68,0.2)] ${
          listOpen ? "flex" : "hidden"
        }`}
      >
        <div className="flex items-center justify-between gap-3 pt-[14px] pe-[14px] pb-2 ps-4">
          <h2
            id="listH"
            className={`m-0 ${
              rtl
                ? "font-arabic font-bold text-[18px] leading-[1.5]"
                : "font-sans font-semibold text-[18px] leading-[1.2] tracking-[-0.01em]"
            }`}
          >
            {t("list.heading")}
          </h2>
          <button
            ref={listCloseRef}
            type="button"
            id="listClose"
            aria-label={t("list.closeAria")}
            onClick={() => closeList(true)}
            className="flex-none w-[36px] h-[36px] rounded-full border border-navy/26 bg-panel grid place-items-center cursor-pointer text-navy/70 hover:text-navy hover:border-navy"
          >
            <CloseIcon className="w-[13px] h-[13px]" />
          </button>
        </div>

        <ul
          ref={listUlRef}
          id="listUl"
          className="list-none m-0 px-2 overflow-y-auto overscroll-contain"
        >
          {orderedList.map((id, idx) => {
            const name = t(`products.${id}.name`);
            return (
              <li
                key={id}
                className={`flex items-center gap-[11px] p-2 ${
                  idx < orderedList.length - 1 ? "border-b border-navy/13" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex-none w-[46px] h-[46px] rounded-[3px] bg-[#b6865f] bg-[position:center_60%] bg-[length:175%] bg-no-repeat"
                  style={{
                    backgroundImage: `url("/assets/showroom/qaalp-p-${id}_640.webp")`,
                  }}
                />
                <span className="flex-1 min-w-0 text-[14px] font-medium leading-[1.3]">
                  <a
                    href={`#p-${id}`}
                    data-go={id}
                    onClick={(e) => {
                      e.preventDefault();
                      closeList(false);
                      walkRef.current.goTo(
                        document.getElementById(`p-${id}`),
                        true,
                        "center",
                      );
                    }}
                    className="no-underline hover:underline"
                  >
                    {name}
                  </a>
                </span>
                <button
                  type="button"
                  data-id={id}
                  aria-label={t("plaque.removeAria", { name })}
                  onClick={() => {
                    const remaining = orderedList.length - 1;
                    toggleProduct(id);
                    if (remaining === 0) {
                      closeList(true);
                    } else {
                      requestAnimationFrame(() => {
                        const buttons =
                          listUlRef.current?.querySelectorAll<HTMLButtonElement>(
                            ".rm",
                          );
                        if (!buttons || !buttons.length) return;
                        buttons[Math.min(idx, buttons.length - 1)].focus();
                      });
                    }
                  }}
                  className="rm flex-none w-[32px] h-[32px] border-0 rounded-full bg-transparent grid place-items-center text-navy/70 cursor-pointer hover:bg-a1 hover:text-navy"
                >
                  <CloseIcon className="w-3 h-3" />
                </button>
              </li>
            );
          })}
        </ul>

        {orderedList.length === 0 ? (
          <p className="m-0 pt-0.5 px-4 pb-[14px] text-[14px] text-navy/70">
            {t("list.empty")}
          </p>
        ) : null}

        <div className="flex items-end justify-between gap-[14px] pt-[10px] px-4 pb-[14px] border-t border-navy/13">
          <p className="m-0 text-[12px] leading-[1.5] text-navy/70">
            {t("list.fine")}
          </p>
          {orderedList.length > 0 ? (
            <button
              type="button"
              id="listClear"
              onClick={() => {
                setList([]);
                saveList([]);
                setLiveMsg("");
                closeList(true);
              }}
              className="flex-none p-0 border-0 bg-transparent text-navy/70 text-[13px] underline underline-offset-[3px] cursor-pointer hover:text-navy"
            >
              {t("list.clear")}
            </button>
          ) : null}
        </div>
      </div>

      {/* Toast & screen-reader live region */}
      <div
        id="toast"
        role="status"
        aria-live="polite"
        className={`fixed z-60 left-1/2 top-[calc(var(--sr-nav-h)+var(--top)+14px)] px-[14px] py-[10px] rounded-[4px] bg-navy text-panel text-[13.5px] shadow-[0_8px_30px_rgba(19,36,68,0.14)] pointer-events-none transition-all duration-300 max-w-[calc(100%-28px)] text-center ${
          toastOn
            ? "opacity-100 -translate-x-1/2 translate-y-0"
            : "opacity-0 -translate-x-1/2 -translate-y-3"
        }`}
      >
        {toastMsg}
      </div>

      <p className="sr-only" aria-live="polite">
        {liveMsg}
      </p>
    </div>
  );
}
