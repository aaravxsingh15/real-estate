import { NextResponse } from "next/server";
import { aiEnabled, errorMessage, generateJSON } from "@/lib/claude";
import { DECK_SCHEMA, type DeckSpec } from "@/lib/deck-types";

export const maxDuration = 300;

const SYSTEM = `You write crisp, client-ready PowerPoint decks for a commercial real-estate consulting firm in Lucknow (Gomti Nagar), India, that helps retailers and corporates pick store/office/warehouse locations and negotiate leases.

Rules:
- Each slide: a short action title (max ~8 words) and 3–5 bullets of max ~14 words each. No paragraphs.
- Choose a layout per slide: "bullets" (default), "two-column" (comparisons, pros/cons — fill leftTitle/leftBullets/rightTitle/rightBullets), "stats" (2–4 big numbers — fill stats), "table" (comparisons across locations — fill table with ≤6 rows, ≤5 columns).
- Leave unused fields as empty strings/arrays.
- Use only facts given in the brief and data; where a number is not given, don't make one up — write the bullet qualitatively.
- Use Indian conventions: ₹, lakh/crore, sq ft.
- Put talking points for the presenter in notes.
- Do NOT include a title slide (it is added automatically); end with a "Next steps" slide.`;

export async function POST(req: Request) {
  if (!aiEnabled()) return NextResponse.json({ error: "AI is not configured" }, { status: 400 });
  const b = (await req.json()) as { deckType?: string; title?: string; clientName?: string; notes?: string; data?: string; slideCount?: number };
  const prompt = `Deck type: ${b.deckType || "Location proposal"}
Deck title: ${b.title || "(suggest one)"}
Prepared for: ${b.clientName || "(client)"}
Target number of content slides: ${b.slideCount || 8}

Consultant's brief / notes:
${b.notes || "(none)"}

${b.data ? `Location data to use (from our internal model; rents are indicative):\n${b.data}` : ""}`;
  try {
    const deck = await generateJSON<DeckSpec>({ system: SYSTEM, prompt, schema: DECK_SCHEMA as unknown as Record<string, unknown> });
    return NextResponse.json(deck);
  } catch (e) {
    return NextResponse.json({ error: errorMessage(e) }, { status: 500 });
  }
}
