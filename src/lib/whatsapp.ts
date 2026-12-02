import { SITE_CONFIG } from "@/config/site";

interface Attribution {
  s: string;
  c: string;
  r: string;
}

const ATTR_KEY = "qaalp_attr";

function getAttribution(): Attribution {
  if (typeof window === "undefined") {
    return { s: "", c: "", r: "" };
  }

  try {
    const cached = window.sessionStorage.getItem(ATTR_KEY);
    if (cached) {
      return JSON.parse(cached) as Attribution;
    }

    const sp = new URLSearchParams(window.location.search);
    const referrerHost =
      document.referrer && !document.referrer.includes(window.location.host)
        ? document.referrer.replace(/^https?:\/\//, "").split("/")[0]
        : "";

    const attr: Attribution = {
      s: sp.get("utm_source") ?? "",
      c: sp.get("utm_campaign") ?? "",
      r: referrerHost,
    };

    window.sessionStorage.setItem(ATTR_KEY, JSON.stringify(attr));
    return attr;
  } catch {
    return { s: "", c: "", r: "" };
  }
}

export function buildWaHref(message: string): string {
  const digits = SITE_CONFIG.whatsapp.replace(/\D/g, "");
  const attr = getAttribution();
  const parts = [attr.s, attr.c].filter(Boolean);
  if (!parts.length && attr.r) {
    parts.push(attr.r);
  }

  const refSuffix = parts.length
    ? `\nRef: ${parts.join(" / ").slice(0, 60)}`
    : "";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message + refSuffix)}`;
}

export function fillTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    values[key] != null ? String(values[key]) : match,
  );
}
