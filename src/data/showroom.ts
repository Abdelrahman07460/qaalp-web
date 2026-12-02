export type AisleCategory = "bags" | "food" | "drinks" | "ship";

export type ShowroomProductId =
  | "twisted-brown"
  | "twisted-white"
  | "art-paper"
  | "die-cut"
  | "flat-handle"
  | "sos"
  | "plastic"
  | "greaseproof"
  | "bagasse"
  | "burger"
  | "sandwich-wrap"
  | "fries-scoop"
  | "pizza"
  | "bakery"
  | "soup"
  | "takeaway"
  | "cutlery"
  | "placemat"
  | "hot-cups"
  | "cold-cups"
  | "cup-carrier"
  | "cardboard"
  | "poly-mailer"
  | "pocket-mailer"
  | "compostable";

export interface AisleDef {
  id: AisleCategory;
  no: string;
}

export interface ProductMark {
  ink: "navy" | "ivory";
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ShowroomProduct {
  id: ShowroomProductId;
  cat: AisleCategory;
  eager?: boolean;
  marks: readonly ProductMark[];
}

export const SHOWROOM_AISLES: readonly AisleDef[] = [
  { id: "bags", no: "01" },
  { id: "food", no: "02" },
  { id: "drinks", no: "03" },
  { id: "ship", no: "04" },
];

export const SHOWROOM_PRODUCTS: readonly ShowroomProduct[] = [
  {
    id: "twisted-brown",
    cat: "bags",
    eager: true,
    marks: [{ ink: "navy", x: 0.486, y: 0.685, w: 0.13, h: 0.13 }],
  },
  {
    id: "twisted-white",
    cat: "bags",
    eager: true,
    marks: [{ ink: "navy", x: 0.38, y: 0.68, w: 0.14, h: 0.14 }],
  },
  {
    id: "art-paper",
    cat: "bags",
    eager: true,
    marks: [{ ink: "navy", x: 0.501, y: 0.63, w: 0.17, h: 0.16 }],
  },
  {
    id: "die-cut",
    cat: "bags",
    marks: [{ ink: "navy", x: 0.572, y: 0.64, w: 0.16, h: 0.16 }],
  },
  {
    id: "flat-handle",
    cat: "bags",
    marks: [
      { ink: "navy", x: 0.337, y: 0.645, w: 0.14, h: 0.14 },
      { ink: "navy", x: 0.667, y: 0.645, w: 0.14, h: 0.14 },
    ],
  },
  {
    id: "sos",
    cat: "bags",
    marks: [{ ink: "navy", x: 0.505, y: 0.69, w: 0.13, h: 0.13 }],
  },
  {
    id: "plastic",
    cat: "bags",
    marks: [{ ink: "navy", x: 0.66, y: 0.66, w: 0.16, h: 0.16 }],
  },

  {
    id: "greaseproof",
    cat: "food",
    marks: [{ ink: "navy", x: 0.4, y: 0.685, w: 0.11, h: 0.11 }],
  },
  {
    id: "bagasse",
    cat: "food",
    marks: [{ ink: "navy", x: 0.5, y: 0.68, w: 0.17, h: 0.11 }],
  },
  {
    id: "burger",
    cat: "food",
    marks: [{ ink: "navy", x: 0.388, y: 0.69, w: 0.13, h: 0.13 }],
  },
  {
    id: "sandwich-wrap",
    cat: "food",
    marks: [{ ink: "navy", x: 0.515, y: 0.545, w: 0.14, h: 0.14 }],
  },
  {
    id: "fries-scoop",
    cat: "food",
    marks: [
      { ink: "navy", x: 0.367, y: 0.69, w: 0.11, h: 0.11 },
      { ink: "navy", x: 0.632, y: 0.69, w: 0.11, h: 0.11 },
    ],
  },
  {
    id: "pizza",
    cat: "food",
    marks: [{ ink: "navy", x: 0.5, y: 0.535, w: 0.18, h: 0.18 }],
  },
  {
    id: "bakery",
    cat: "food",
    marks: [{ ink: "navy", x: 0.503, y: 0.69, w: 0.12, h: 0.12 }],
  },
  {
    id: "soup",
    cat: "food",
    marks: [
      { ink: "navy", x: 0.625, y: 0.69, w: 0.12, h: 0.12 },
      { ink: "navy", x: 0.396, y: 0.565, w: 0.1, h: 0.09 },
    ],
  },
  { id: "takeaway", cat: "food", marks: [] },
  {
    id: "cutlery",
    cat: "food",
    marks: [{ ink: "navy", x: 0.497, y: 0.67, w: 0.11, h: 0.11 }],
  },
  {
    id: "placemat",
    cat: "food",
    marks: [{ ink: "navy", x: 0.5, y: 0.47, w: 0.16, h: 0.16 }],
  },

  {
    id: "hot-cups",
    cat: "drinks",
    marks: [
      { ink: "navy", x: 0.281, y: 0.7, w: 0.09, h: 0.09 },
      { ink: "navy", x: 0.5, y: 0.675, w: 0.1, h: 0.1 },
      { ink: "navy", x: 0.725, y: 0.66, w: 0.1, h: 0.1 },
    ],
  },
  {
    id: "cold-cups",
    cat: "drinks",
    marks: [
      { ink: "ivory", x: 0.333, y: 0.7, w: 0.08, h: 0.08 },
      { ink: "navy", x: 0.5, y: 0.7, w: 0.09, h: 0.09 },
      { ink: "navy", x: 0.665, y: 0.7, w: 0.09, h: 0.09 },
    ],
  },
  {
    id: "cup-carrier",
    cat: "drinks",
    marks: [{ ink: "navy", x: 0.5, y: 0.72, w: 0.14, h: 0.1 }],
  },

  {
    id: "cardboard",
    cat: "ship",
    marks: [
      { ink: "navy", x: 0.51, y: 0.44, w: 0.14, h: 0.12 },
      { ink: "navy", x: 0.51, y: 0.745, w: 0.12, h: 0.08 },
    ],
  },
  {
    id: "poly-mailer",
    cat: "ship",
    marks: [{ ink: "navy", x: 0.5, y: 0.58, w: 0.15, h: 0.15 }],
  },
  {
    id: "pocket-mailer",
    cat: "ship",
    marks: [{ ink: "navy", x: 0.5, y: 0.445, w: 0.12, h: 0.08 }],
  },
  {
    id: "compostable",
    cat: "ship",
    marks: [{ ink: "ivory", x: 0.536, y: 0.62, w: 0.14, h: 0.14 }],
  },
];
