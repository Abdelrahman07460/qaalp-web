export type Segment = "fashion" | "food";
export type BrandingMethod = "stock" | "print" | "custom";
export type FinishOption = "c1" | "c2" | "print" | "foil" | "deboss";
export type ShipDestination = "cairo" | "egypt" | "ksa";
export type RestockSchedule = "2w" | "4w" | "once";

export interface QuoteItemConfig {
  id:
    | "bag"
    | "mailer"
    | "tissue"
    | "seal"
    | "card"
    | "fbag"
    | "meal"
    | "pizza"
    | "burger"
    | "wrap"
    | "fseal";
  defaultOn: boolean;
}

export const SITE_CONFIG = {
  baseUrl: "https://qaalp.com",
  whatsapp: "201120090004",
  telephone: "+201120090004",
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID ?? "",
  pixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "",
  items: {
    fashion: [
      { id: "bag", defaultOn: true },
      { id: "mailer", defaultOn: false },
      { id: "tissue", defaultOn: true },
      { id: "seal", defaultOn: true },
      { id: "card", defaultOn: true },
    ],
    food: [
      { id: "fbag", defaultOn: true },
      { id: "meal", defaultOn: true },
      { id: "pizza", defaultOn: false },
      { id: "burger", defaultOn: false },
      { id: "wrap", defaultOn: true },
      { id: "fseal", defaultOn: false },
    ],
  } satisfies Record<Segment, readonly QuoteItemConfig[]>,
} as const;
