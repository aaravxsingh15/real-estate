"use client";
import type { DeckSpec, Slide } from "./deck-types";
import { BRAND } from "./brand";

const NAVY = "0B0D0E";
const GOLD = "08777E";
const INK = "1F2937";
const LIGHT = "F3F4F6";

export async function buildPptx(deck: DeckSpec, clientName: string, fileName: string) {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
  pptx.title = deck.title;
  pptx.company = BRAND.firm;

  pptx.defineSlideMaster({
    title: "CONTENT",
    background: { color: "FFFFFF" },
    objects: [
      { rect: { x: 0, y: 0, w: 13.33, h: 0.12, fill: { color: GOLD } } },
      { rect: { x: 0, y: 7.1, w: 13.33, h: 0.4, fill: { color: NAVY } } },
      { text: { text: `${BRAND.firm}  ·  ${BRAND.city}`, options: { x: 0.5, y: 7.12, w: 9, h: 0.36, fontSize: 10, color: "FFFFFF", fontFace: "Calibri" } } },
    ],
    slideNumber: { x: 12.4, y: 7.14, w: 0.6, h: 0.32, fontSize: 10, color: "FFFFFF" },
  });

  // Title slide
  const t = pptx.addSlide();
  t.background = { color: NAVY };
  t.addShape("rect", { x: 0.6, y: 2.2, w: 0.08, h: 2.2, fill: { color: "4CC9C2" } });
  t.addText(deck.title, { x: 0.95, y: 2.1, w: 11.5, h: 1.4, fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Calibri" });
  t.addText(deck.subtitle, { x: 0.95, y: 3.5, w: 11.5, h: 0.8, fontSize: 20, color: "D1D5DB", fontFace: "Calibri" });
  t.addText(
    [
      { text: clientName ? `Prepared for ${clientName}` : "", options: { breakLine: true } },
      { text: `${BRAND.firm} · ${new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}` },
    ],
    { x: 0.95, y: 5.6, w: 11.5, h: 0.9, fontSize: 14, color: "4CC9C2", fontFace: "Calibri" },
  );

  for (const s of deck.slides) addContentSlide(pptx, s);

  await pptx.writeFile({ fileName: fileName.endsWith(".pptx") ? fileName : `${fileName}.pptx` });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function addContentSlide(pptx: any, s: Slide) {
  const slide = pptx.addSlide({ masterName: "CONTENT" });
  slide.addText(s.title, { x: 0.5, y: 0.35, w: 12.3, h: 0.9, fontSize: 28, bold: true, color: NAVY, fontFace: "Calibri" });
  const bulletOpts = { fontSize: 18, color: INK, fontFace: "Calibri", paraSpaceAfter: 10, valign: "top" as const };
  const asBullets = (xs: string[]) => xs.map((b) => ({ text: b, options: { bullet: { code: "25A0" }, breakLine: true } }));

  if (s.layout === "two-column" && (s.leftBullets.length || s.rightBullets.length)) {
    [
      { x: 0.5, title: s.leftTitle, items: s.leftBullets },
      { x: 6.9, title: s.rightTitle, items: s.rightBullets },
    ].forEach((c) => {
      slide.addShape("rect", { x: c.x, y: 1.45, w: 5.9, h: 5.3, fill: { color: LIGHT }, line: { color: LIGHT } });
      slide.addText(c.title, { x: c.x + 0.25, y: 1.6, w: 5.4, h: 0.6, fontSize: 20, bold: true, color: GOLD, fontFace: "Calibri" });
      slide.addText(asBullets(c.items), { x: c.x + 0.25, y: 2.3, w: 5.4, h: 4.3, ...bulletOpts, fontSize: 16 });
    });
  } else if (s.layout === "stats" && s.stats.length) {
    const n = Math.min(4, s.stats.length);
    const w = (12.3 - (n - 1) * 0.3) / n;
    s.stats.slice(0, 4).forEach((st, i) => {
      const x = 0.5 + i * (w + 0.3);
      slide.addShape("rect", { x, y: 1.7, w, h: 2.4, fill: { color: NAVY } });
      slide.addText(st.value, { x, y: 1.85, w, h: 1.3, fontSize: 36, bold: true, color: "FFFFFF", align: "center", fontFace: "Calibri" });
      slide.addText(st.label, { x: x + 0.15, y: 3.1, w: w - 0.3, h: 0.9, fontSize: 14, color: "D1D5DB", align: "center", fontFace: "Calibri" });
    });
    if (s.bullets.length) slide.addText(asBullets(s.bullets), { x: 0.5, y: 4.4, w: 12.3, h: 2.5, ...bulletOpts, fontSize: 16 });
  } else if (s.layout === "table" && s.table.headers.length) {
    const header = s.table.headers.map((h) => ({ text: h, options: { bold: true, color: "FFFFFF", fill: { color: NAVY } } }));
    const rows = s.table.rows.map((r, i) => r.map((c) => ({ text: c, options: { fill: { color: i % 2 ? "FFFFFF" : LIGHT } } })));
    slide.addTable([header, ...rows], {
      x: 0.5, y: 1.45, w: 12.3, fontSize: 13, fontFace: "Calibri", color: INK, border: { type: "solid", color: "E5E7EB", pt: 1 }, autoPage: false,
    });
    if (s.bullets.length) slide.addText(asBullets(s.bullets), { x: 0.5, y: 5.6, w: 12.3, h: 1.4, ...bulletOpts, fontSize: 14 });
  } else {
    slide.addText(asBullets(s.bullets.length ? s.bullets : s.leftBullets.concat(s.rightBullets)), { x: 0.5, y: 1.45, w: 12.3, h: 5.4, ...bulletOpts });
  }
  if (s.notes) slide.addNotes(s.notes);
}
