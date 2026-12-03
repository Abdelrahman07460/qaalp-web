import { describe, expect, test } from "bun:test";
import {
  formatOrders,
  ORDERS_DEFAULT,
  ordersToPos,
  posToOrders,
  SLIDER_MAX,
} from "./quote";

describe("posToOrders", () => {
  test("covers the full range", () => {
    expect(posToOrders(0)).toBe(20);
    expect(posToOrders(SLIDER_MAX)).toBe(10_000);
  });

  test("never goes down as the slider moves right", () => {
    let prev = 0;
    for (let p = 0; p <= SLIDER_MAX; p++) {
      const v = posToOrders(p);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });

  test("rounds to friendly steps", () => {
    for (let p = 0; p <= SLIDER_MAX; p++) {
      const v = posToOrders(p);
      const step = v < 200 ? 10 : v < 1000 ? 25 : v < 3000 ? 50 : 100;
      expect(v % step, `position ${p} gave ${v}`).toBe(0);
    }
  });
});

describe("ordersToPos", () => {
  test("default starts where the original site did", () => {
    expect(posToOrders(ordersToPos(ORDERS_DEFAULT))).toBe(ORDERS_DEFAULT);
  });

  test("clamps outside the range", () => {
    expect(ordersToPos(1)).toBe(0);
    expect(ordersToPos(1_000_000)).toBe(SLIDER_MAX);
  });
});

describe("formatOrders", () => {
  test("uses English digits with thousands separators in every language", () => {
    expect(formatOrders(300)).toBe("300");
    expect(formatOrders(1500)).toBe("1,500");
    expect(formatOrders(10_000)).toBe("10,000");
  });
});
