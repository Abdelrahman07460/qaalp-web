import { describe, expect, test } from "bun:test";
import { SITE_CONFIG } from "@/config/site";
import { buildWaHref, fillTemplate } from "./whatsapp";

describe("fillTemplate", () => {
  test("replaces known placeholders", () => {
    expect(fillTemplate("a {x} b {y}", { x: 1, y: "two" })).toBe("a 1 b two");
  });

  test("leaves unknown placeholders untouched", () => {
    expect(fillTemplate("keep {missing}", {})).toBe("keep {missing}");
  });
});

describe("buildWaHref", () => {
  test("points at the sales number with the message encoded", () => {
    const href = buildWaHref("Hi Qaalp\n• item");
    expect(href.startsWith(`https://wa.me/${SITE_CONFIG.whatsapp}?text=`)).toBe(
      true,
    );
    expect(decodeURIComponent(href.split("?text=")[1])).toBe("Hi Qaalp\n• item");
  });

  test("the sales number is digits only", () => {
    expect(SITE_CONFIG.whatsapp).toMatch(/^\d{10,15}$/);
  });
});
