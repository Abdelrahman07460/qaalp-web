import { describe, expect, test } from "bun:test";
import ar from "../../messages/ar.json";
import en from "../../messages/en.json";

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out[path] = value;
    else Object.assign(out, flatten(value, path));
  }
  return out;
}

const flatEn = flatten(en as Tree);
const flatAr = flatten(ar as Tree);

const placeholders = (s: string) =>
  [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("translations", () => {
  test("English and Arabic have the same keys", () => {
    expect(Object.keys(flatAr).sort()).toEqual(Object.keys(flatEn).sort());
  });

  test("no empty strings", () => {
    for (const [lang, flat] of [
      ["en", flatEn],
      ["ar", flatAr],
    ] as const) {
      for (const [key, value] of Object.entries(flat)) {
        expect(value.trim().length, `${lang}:${key}`).toBeGreaterThan(0);
      }
    }
  });

  test("placeholders match between languages", () => {
    for (const key of Object.keys(flatEn)) {
      expect(placeholders(flatAr[key]), key).toEqual(placeholders(flatEn[key]));
    }
  });

  test("the WhatsApp quote message keeps its fields in both languages", () => {
    for (const flat of [flatEn, flatAr]) {
      expect(placeholders(flat["home.quote.waTemplate"])).toEqual(
        ["items", "method", "orders", "restock", "seg", "ship"].sort(),
      );
    }
  });
});
