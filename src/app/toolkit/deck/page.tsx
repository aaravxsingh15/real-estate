"use client";
import { useEffect, useState } from "react";
import { LOCALITIES } from "@/data/localities";
import { BUSINESS_TYPES, formatINR, recommend } from "@/lib/recommender";
import { emptySlide, type DeckSpec, type Slide } from "@/lib/deck-types";
import { buildPptx } from "@/lib/pptx";

const DECK_TYPES = ["Location proposal for a client", "Site comparison", "Lucknow market overview", "Lease negotiation brief", "Company / services pitch"];

function localityTable(ids: string[], businessTypeId: string, area: number, budget: number) {
  const r = recommend({ businessTypeId, monthlyBudget: budget, areaSqft: area, priorities: [] }, LOCALITIES.length);
  return r.recommendations.filter((x) => ids.includes(x.locality.id));
}

/** Offline deck: "# Title" lines start a slide, other lines become bullets. */
function deckFromNotes(title: string, notes: string): Slide[] {
  const slides: Slide[] = [];
  let cur: Slide | null = null;
  for (const raw of notes.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) {
      cur = emptySlide(line.replace(/^#+\s*/, ""));
      slides.push(cur);
    } else {
      if (!cur) { cur = emptySlide(title || "Overview"); slides.push(cur); }
      cur.bullets.push(line.replace(/^[-*•]\s*/, ""));
    }
  }
  return slides;
}

export default function DeckPage() {
  const [ai, setAi] = useState<boolean | null>(null);
  const [deckType, setDeckType] = useState(DECK_TYPES[0]);
  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [notes, setNotes] = useState("");
  const [slideCount, setSlideCount] = useState(8);
  const [picked, setPicked] = useState<string[]>([]);
  const [businessTypeId, setBusinessTypeId] = useState(BUSINESS_TYPES[0].id);
  const [area, setArea] = useState(BUSINESS_TYPES[0].typicalArea);
  const [budget, setBudget] = useState(2500000);
  const [deck, setDeck] = useState<DeckSpec | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/toolkit/status").then((r) => r.json()).then((s) => setAi(s.ai)).catch(() => setAi(false));
  }, []);

  function comparisonSlides(): { slides: Slide[]; data: string } {
    if (!picked.length) return { slides: [], data: "" };
    const rows = localityTable(picked, businessTypeId, area, budget);
    const bt = BUSINESS_TYPES.find((b) => b.id === businessTypeId)!;
    const table = emptySlide("Shortlisted locations compared", "table");
    table.table = {
      headers: ["Location", "Match score", "Est. rent / month", "₹ / sq ft", "Key strengths"],
      rows: rows.map((r) => [r.locality.name, String(Math.round(r.score)), `${formatINR(r.estMonthlyRent.low)}–${formatINR(r.estMonthlyRent.high)}`, `₹${r.rentPerSqft}`, r.reasons.slice(0, 2).join("; ") || "—"]),
    };
    table.bullets = [`Format: ${bt.label} · ${area.toLocaleString("en-IN")} sq ft · budget ${formatINR(budget)}/month. Rents indicative, subject to verification.`];
    const data = rows
      .map((r) => `- ${r.locality.name} (${r.locality.zone}): score ${Math.round(r.score)}/100; est. rent ${formatINR(r.estMonthlyRent.mid)}/month (₹${r.rentPerSqft}/sq ft); strengths: ${r.reasons.join("; ") || "n/a"}; cautions: ${r.cautions.join("; ") || "none"}; ${r.locality.description}`)
      .join("\n");
    return { slides: [table], data: `Client format: ${bt.label}, ${area} sq ft, budget ${formatINR(budget)}/month\n${data}` };
  }

  async function generate() {
    setLoading(true);
    setError("");
    const comp = comparisonSlides();
    try {
      if (ai) {
        const res = await fetch("/api/toolkit/deck", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ deckType, title, clientName, notes, data: comp.data, slideCount }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to generate");
        const d = json as DeckSpec;
        // Insert the exact data table after the first AI slide.
        if (comp.slides.length) d.slides.splice(Math.min(1, d.slides.length), 0, ...comp.slides);
        setDeck(d);
      } else {
        const slides = [...deckFromNotes(title, notes)];
        slides.splice(Math.min(1, slides.length), 0, ...comp.slides);
        if (!slides.length) throw new Error("Add some notes (use '# Slide title' lines) or pick locations.");
        setDeck({ title: title || deckType, subtitle: title ? deckType : "Lucknow commercial real estate", slides });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function updateSlide(i: number, patch: Partial<Slide>) {
    if (!deck) return;
    const slides = deck.slides.map((s, j) => (j === i ? { ...s, ...patch } : s));
    setDeck({ ...deck, slides });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="card space-y-4 p-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">PPT maker</h1>
          <p className="text-sm text-ink2">
            {ai === false
              ? "AI is off: write notes with '# Slide title' lines and bullets underneath; we'll lay them out."
              : "Describe the deck in plain words — AI writes the slides, you review, then download the .pptx."}
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="label">Deck type</label>
            <select className="input" value={deckType} onChange={(e) => setDeckType(e.target.value)}>
              {DECK_TYPES.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Client name</label>
            <input className="input" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="e.g. Avenue Supermarts" />
          </div>
        </div>
        <div>
          <label className="label">Deck title</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Store expansion options — East Lucknow" />
        </div>
        <div>
          <label className="label">Notes / brief</label>
          <textarea
            className="input min-h-40 text-sm"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={ai === false ? "# Why East Lucknow\n- Fast residential growth\n- Wide roads, parking\n# Next steps\n- Site visits next week" : "e.g. Client wants 2 new hypermarkets in east Lucknow by Q3. Focus on family catchment, parking, truck access. Recommend Gomti Nagar Extension as #1, Faizabad Road as backup. Mention timeline: LOI in 3 weeks, fit-out 4 months."}
          />
        </div>

        <details className="rounded-lg border border-line p-3" open>
          <summary className="cursor-pointer text-sm font-semibold text-ink">Add a location comparison slide (optional)</summary>
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {LOCALITIES.map((l) => (
                <span
                  key={l.id}
                  onClick={() => setPicked((p) => (p.includes(l.id) ? p.filter((x) => x !== l.id) : [...p, l.id]))}
                  className={`chip ${picked.includes(l.id) ? "border-ink bg-ink text-bg" : "border-line text-ink2 hover:border-accent"}`}
                >
                  {l.name.split(" (")[0]}
                </span>
              ))}
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              <select className="input" value={businessTypeId} onChange={(e) => { setBusinessTypeId(e.target.value); setArea(BUSINESS_TYPES.find((b) => b.id === e.target.value)!.typicalArea); }}>
                {BUSINESS_TYPES.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
              </select>
              <input className="input" type="number" value={area} onChange={(e) => setArea(Number(e.target.value))} title="Area sq ft" />
              <input className="input" type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} title="Budget ₹/month" />
            </div>
          </div>
        </details>

        {ai && (
          <div>
            <label className="label">Number of slides: {slideCount}</label>
            <input type="range" min={4} max={15} value={slideCount} onChange={(e) => setSlideCount(Number(e.target.value))} className="w-full" />
          </div>
        )}
        {error && <p className="rounded-lg bg-crit/10 p-3 text-sm text-crit">{error}</p>}
        <button className="btn w-full" disabled={loading || (!notes.trim() && !picked.length)} onClick={generate}>
          {loading ? "Writing slides… (up to a minute)" : "Generate slides"}
        </button>
      </div>

      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold tracking-tight text-ink">Preview {deck && `· ${deck.slides.length + 1} slides`}</h2>
          {deck && (
            <button className="btn" onClick={() => buildPptx(deck, clientName, (deck.title || "deck").replace(/[^\w\- ]+/g, "").slice(0, 60))}>
              ⬇ Download .pptx
            </button>
          )}
        </div>
        {!deck && <p className="text-sm text-ink3">Your slides will appear here. You can edit text before downloading.</p>}
        {deck && (
          <div className="space-y-3">
            <div className="rounded-lg bg-bg3 p-4 text-ink border border-line">
              <input className="w-full bg-transparent text-lg font-semibold tracking-tight outline-none" value={deck.title} onChange={(e) => setDeck({ ...deck, title: e.target.value })} />
              <input className="w-full bg-transparent text-sm text-ink2 outline-none" value={deck.subtitle} onChange={(e) => setDeck({ ...deck, subtitle: e.target.value })} />
            </div>
            {deck.slides.map((s, i) => (
              <div key={i} className="rounded-lg border border-line p-4">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <input className="flex-1 font-semibold text-ink outline-none" value={s.title} onChange={(e) => updateSlide(i, { title: e.target.value })} />
                  <span className="mono-label text-[10px]">{s.layout}</span>
                  <button className="text-xs text-crit" onClick={() => setDeck({ ...deck, slides: deck.slides.filter((_, j) => j !== i) })}>Remove</button>
                </div>
                {s.layout === "table" ? (
                  <table className="w-full text-xs">
                    <thead><tr>{s.table.headers.map((h) => <th key={h} className="border bg-bg3 px-1 py-0.5 text-left">{h}</th>)}</tr></thead>
                    <tbody>{s.table.rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci} className="border px-1 py-0.5">{c}</td>)}</tr>)}</tbody>
                  </table>
                ) : s.layout === "stats" ? (
                  <div className="flex flex-wrap gap-2 text-xs">{s.stats.map((st) => <span key={st.label} className="rounded bg-bg3 px-2 py-1"><b>{st.value}</b> {st.label}</span>)}</div>
                ) : null}
                {s.layout === "two-column" ? (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><b>{s.leftTitle}</b><ul className="list-disc pl-4">{s.leftBullets.map((b) => <li key={b}>{b}</li>)}</ul></div>
                    <div><b>{s.rightTitle}</b><ul className="list-disc pl-4">{s.rightBullets.map((b) => <li key={b}>{b}</li>)}</ul></div>
                  </div>
                ) : (
                  s.bullets.length > 0 && (
                    <textarea
                      className="mt-1 w-full resize-y rounded border border-line p-1 text-xs outline-none focus:border-line"
                      rows={Math.max(2, s.bullets.length)}
                      value={s.bullets.join("\n")}
                      onChange={(e) => updateSlide(i, { bullets: e.target.value.split("\n") })}
                    />
                  )
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
