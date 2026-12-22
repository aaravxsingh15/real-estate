export type Slide = {
  title: string;
  layout: "bullets" | "two-column" | "stats" | "table";
  bullets: string[];
  leftTitle: string;
  leftBullets: string[];
  rightTitle: string;
  rightBullets: string[];
  stats: { label: string; value: string }[];
  table: { headers: string[]; rows: string[][] };
  notes: string;
};

export type DeckSpec = { title: string; subtitle: string; slides: Slide[] };

const str = { type: "string" };
const strArr = { type: "array", items: str };

export const DECK_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "subtitle", "slides"],
  properties: {
    title: str,
    subtitle: str,
    slides: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "layout", "bullets", "leftTitle", "leftBullets", "rightTitle", "rightBullets", "stats", "table", "notes"],
        properties: {
          title: str,
          layout: { type: "string", enum: ["bullets", "two-column", "stats", "table"] },
          bullets: strArr,
          leftTitle: str,
          leftBullets: strArr,
          rightTitle: str,
          rightBullets: strArr,
          stats: {
            type: "array",
            items: { type: "object", additionalProperties: false, required: ["label", "value"], properties: { label: str, value: str } },
          },
          table: {
            type: "object",
            additionalProperties: false,
            required: ["headers", "rows"],
            properties: { headers: strArr, rows: { type: "array", items: strArr } },
          },
          notes: str,
        },
      },
    },
  },
} as const;

export function emptySlide(title: string, layout: Slide["layout"] = "bullets"): Slide {
  return { title, layout, bullets: [], leftTitle: "", leftBullets: [], rightTitle: "", rightBullets: [], stats: [], table: { headers: [], rows: [] }, notes: "" };
}
