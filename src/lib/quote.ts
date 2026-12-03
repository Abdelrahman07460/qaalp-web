// Pure helpers for the quote calculator (same maths as the original qaalp.js).

export const ORDERS_MIN = 20;
export const ORDERS_MAX = 10_000;
export const ORDERS_DEFAULT = 300;
/** The range input runs 0..1000 and maps logarithmically to ORDERS_MIN..ORDERS_MAX. */
export const SLIDER_MAX = 1000;

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Slider position (0..1000) to a monthly order count, rounded to a friendly step. */
export function posToOrders(p: number): number {
  const v = ORDERS_MIN * Math.pow(ORDERS_MAX / ORDERS_MIN, p / SLIDER_MAX);
  const step = v < 200 ? 10 : v < 1000 ? 25 : v < 3000 ? 50 : 100;
  return Math.round(v / step) * step;
}

/** Monthly order count to the nearest slider position. Only used for the initial value. */
export function ordersToPos(o: number): number {
  return Math.round(
    (SLIDER_MAX * Math.log(clamp(o, ORDERS_MIN, ORDERS_MAX) / ORDERS_MIN)) /
      Math.log(ORDERS_MAX / ORDERS_MIN),
  );
}

export function formatOrders(n: number): string {
  const v = Math.round(n * 10) / 10;
  return v.toLocaleString("en-US", { maximumFractionDigits: 1 });
}
