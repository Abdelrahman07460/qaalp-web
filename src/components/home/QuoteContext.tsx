"use client";

import { createContext, useCallback, useContext, useState } from "react";
import {
  SITE_CONFIG,
  type BrandingMethod,
  type FinishOption,
  type RestockSchedule,
  type Segment,
  type ShipDestination,
} from "@/config/site";
import { track } from "@/lib/analytics";
import {
  ORDERS_DEFAULT,
  ordersToPos,
  posToOrders,
} from "@/lib/quote";

export type PickPreset = BrandingMethod | "pizza";

interface QuoteState {
  seg: Segment;
  method: BrandingMethod;
  finish: {
    print: Extract<FinishOption, "c1" | "c2">;
    custom: Extract<FinishOption, "print" | "foil" | "deboss">;
  };
  orders: number;
  /** Raw slider position, kept so the thumb moves smoothly (orders are rounded to steps). */
  ordersPos: number;
  ship: ShipDestination;
  restock: RestockSchedule;
  items: {
    fashion: Record<string, boolean>;
    food: Record<string, boolean>;
  };
}

function buildInitialItems(): QuoteState["items"] {
  const fashion: Record<string, boolean> = {};
  const food: Record<string, boolean> = {};
  for (const it of SITE_CONFIG.items.fashion) fashion[it.id] = it.defaultOn;
  for (const it of SITE_CONFIG.items.food) food[it.id] = it.defaultOn;
  return { fashion, food };
}

interface QuoteContextValue {
  state: QuoteState;
  setSeg: (seg: Segment) => void;
  setMethod: (method: BrandingMethod) => void;
  setFinish: (val: FinishOption) => void;
  toggleItem: (id: string, checked: boolean) => void;
  setOrdersPos: (pos: number) => void;
  setShip: (ship: ShipDestination) => void;
  setRestock: (restock: RestockSchedule) => void;
  pickPreset: (preset: PickPreset) => void;
}

const QuoteContext = createContext<QuoteContextValue | null>(null);

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<QuoteState>(() => ({
    seg: "fashion",
    method: "print",
    finish: { print: "c1", custom: "print" },
    orders: ORDERS_DEFAULT,
    ordersPos: ordersToPos(ORDERS_DEFAULT),
    ship: "cairo",
    restock: "4w",
    items: buildInitialItems(),
  }));

  const setSeg = useCallback((seg: Segment) => {
    setState((prev) => ({
      ...prev,
      seg,
      ship: seg === "food" && prev.ship === "ksa" ? "cairo" : prev.ship,
    }));
  }, []);

  const setMethod = useCallback((method: BrandingMethod) => {
    setState((prev) => ({ ...prev, method }));
  }, []);

  const setFinish = useCallback((val: FinishOption) => {
    setState((prev) => {
      if (prev.method === "print" && (val === "c1" || val === "c2")) {
        return { ...prev, finish: { ...prev.finish, print: val } };
      }
      if (
        prev.method === "custom" &&
        (val === "print" || val === "foil" || val === "deboss")
      ) {
        return { ...prev, finish: { ...prev.finish, custom: val } };
      }
      return prev;
    });
  }, []);

  const toggleItem = useCallback((id: string, checked: boolean) => {
    setState((prev) => ({
      ...prev,
      items: {
        ...prev.items,
        [prev.seg]: {
          ...prev.items[prev.seg],
          [id]: checked,
        },
      },
    }));
  }, []);

  const setOrdersPos = useCallback((pos: number) => {
    setState((prev) => ({ ...prev, ordersPos: pos, orders: posToOrders(pos) }));
  }, []);

  const setShip = useCallback((ship: ShipDestination) => {
    setState((prev) => ({ ...prev, ship }));
  }, []);

  const setRestock = useCallback((restock: RestockSchedule) => {
    setState((prev) => ({ ...prev, restock }));
  }, []);

  const pickPreset = useCallback((preset: PickPreset) => {
    if (preset === "pizza") {
      setState((prev) => {
        const nextFood: Record<string, boolean> = {};
        for (const it of SITE_CONFIG.items.food) {
          nextFood[it.id] =
            it.id === "pizza" || it.id === "burger" || it.id === "fseal";
        }
        return {
          ...prev,
          seg: "food",
          ship: prev.ship === "ksa" ? "cairo" : prev.ship,
          items: { ...prev.items, food: nextFood },
        };
      });
    } else {
      setState((prev) => ({ ...prev, method: preset }));
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    document
      .getElementById("quote")
      ?.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    track("calc_pick", { method: preset });
  }, []);

  return (
    <QuoteContext.Provider
      value={{
        state,
        setSeg,
        setMethod,
        setFinish,
        toggleItem,
        setOrdersPos,
        setShip,
        setRestock,
        pickPreset,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
}

export function useQuote(): QuoteContextValue {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error("useQuote must be used inside QuoteProvider");
  return ctx;
}
