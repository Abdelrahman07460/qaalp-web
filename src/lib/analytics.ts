"use client";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export interface TrackParams {
  kit?: string;
  method?: string;
  placement?: string;
  film?: string;
  to?: string;
  room?: string;
  segment?: string;
  items?: number;
}

export function beacon(eventName: string, params: TrackParams = {}): void {
  try {
    const referrerHost =
      document.referrer && !document.referrer.includes(window.location.host)
        ? document.referrer
            .replace(/^https?:\/\//, "")
            .split("/")[0]
            .slice(0, 40)
        : "";

    const body = new URLSearchParams({
      e: String(eventName).slice(0, 32),
      p: window.location.pathname.slice(0, 40),
      k: String(
        params.kit ??
          params.method ??
          params.placement ??
          params.film ??
          params.to ??
          params.room ??
          "",
      ).slice(0, 24),
      r: referrerHost,
      m: window.matchMedia("(max-width: 760px)").matches ? "m" : "d",
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/e/",
        new Blob([body.toString()], {
          type: "application/x-www-form-urlencoded",
        }),
      );
    }
  } catch {
    // Non-blocking
  }
}

export function track(eventName: string, params: TrackParams = {}): void {
  try {
    window.gtag?.("event", eventName, params);
  } catch {
    // Ignore
  }
  beacon(eventName, params);
}

export function trackPixel(eventName: "Lead" | "Contact"): void {
  try {
    window.fbq?.("track", eventName);
  } catch {
    // Ignore
  }
}
