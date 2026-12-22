"use client";
import { useMemo, useState } from "react";
import {
  BUSINESS_TYPES,
  PRIORITY_OPTIONS,
  formatINR,
  parseBrief,
  recommend,
  type FeatureKey,
  type RecommendResult,
} from "@/lib/recommender";
import { BRAND } from "@/lib/brand";

const ZONES = ["Central", "East", "North", "South", "West", "Outer"];

export default function Recommender() {
  const [brief, setBrief] = useState("");
  const [businessTypeId, setBusinessTypeId] = useState(BUSINESS_TYPES[0].id);
  const [budget, setBudget] = useState(2500000);
  const [area, setArea] = useState(BUSINESS_TYPES[0].typicalArea);
  const [priorities, setPriorities] = useState<FeatureKey[]>([]);
  const [zones, setZones] = useState<string[]>([]);
  const [result, setResult] = useState<RecommendResult | null>(null);
  const [autoMsg, setAutoMsg] = useState("");

  const bt = useMemo(() => BUSINESS_TYPES.find((b) => b.id === businessTypeId)!, [businessTypeId]);

  function autofill() {
    const p = parseBrief(brief);
    const parts: string[] = [];
    if (p.businessTypeId) {
      setBusinessTypeId(p.businessTypeId);
      parts.push(BUSINESS_TYPES.find((b) => b.id === p.businessTypeId)!.label);
      if (!p.areaSqft) setArea(BUSINESS_TYPES.find((b) => b.id === p.businessTypeId)!.typicalArea);
    }
    if (p.areaSqft) { setArea(p.areaSqft); parts.push(`${p.areaSqft.toLocaleString("en-IN")} sq ft`); }
    if (p.monthlyBudget) { setBudget(p.monthlyBudget); parts.push(`${formatINR(p.monthlyBudget)}/month`); }
    setAutoMsg(parts.length ? `Detected: ${parts.join(" · ")}` : "Couldn't detect details — please fill the fields below.");
  }

  function run(e?: React.FormEvent) {
    e?.preventDefault();
    const r = recommend({ businessTypeId, monthlyBudget: budget, areaSqft: area, priorities, zones, notes: brief });
    setResult(r);
    setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  const toggle = <T,>(arr: T[], v: T, set: (x: T[]) => void) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  return (
    <div className="space-y-8">
      <form onSubmit={run} className="card space-y-5 p-6">
        <div>
          <label className="label">Describe what you need (optional — we&apos;ll read the keywords)</label>
          <textarea
            className="input min-h-24"
            placeholder="e.g. We are a value supermarket chain looking for 30,000 sq ft with parking near family residential areas, budget 25 lakh per month, prefer upcoming areas with less competition."
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
          />
          <div className="mt-2 flex items-center gap-3">
            <button type="button" className="btn-outline" onClick={autofill} disabled={!brief.trim()}>✨ Auto-fill from text</button>
            {autoMsg && <span className="text-xs text-gray-600">{autoMsg}</span>}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label">Business type</label>
            <select
              className="input"
              value={businessTypeId}
              onChange={(e) => {
                setBusinessTypeId(e.target.value);
                setArea(BUSINESS_TYPES.find((b) => b.id === e.target.value)!.typicalArea);
              }}
            >
              {BUSINESS_TYPES.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Monthly rent budget (₹)</label>
            <input className="input" type="number" min={1000} step={1000} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
            <p className="mt-1 text-xs text-gray-500">{formatINR(budget)} per month</p>
          </div>
          <div>
            <label className="label">Area required (sq ft)</label>
            <input className="input" type="number" min={100} step={100} value={area} onChange={(e) => setArea(Number(e.target.value))} />
            <p className="mt-1 text-xs text-gray-500">Typical for this format: {bt.typicalArea.toLocaleString("en-IN")} sq ft</p>
          </div>
        </div>

        <div>
          <label className="label">What matters most? (pick any)</label>
          <div className="flex flex-wrap gap-2">
            {PRIORITY_OPTIONS.map((p) => (
              <span
                key={p.id}
                onClick={() => toggle(priorities, p.id, setPriorities)}
                className={`chip ${priorities.includes(p.id) ? "border-navy bg-navy text-white" : "border-gray-300 bg-white text-gray-700 hover:border-navy"}`}
              >
                {p.label}
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="label">Preferred zones of Lucknow (leave empty for all)</label>
          <div className="flex flex-wrap gap-2">
            {ZONES.map((z) => (
              <span
                key={z}
                onClick={() => toggle(zones, z, setZones)}
                className={`chip ${zones.includes(z) ? "border-gold bg-gold text-white" : "border-gray-300 bg-white text-gray-700 hover:border-gold"}`}
              >
                {z}
              </span>
            ))}
          </div>
        </div>

        <button className="btn w-full py-3 text-base">Recommend locations →</button>
      </form>

      {result && (
        <section id="results" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-navy">Top locations for you</h2>
              <p className="text-sm text-gray-600">
                {result.businessType.label} · {result.input.areaSqft.toLocaleString("en-IN")} sq ft · budget {formatINR(result.input.monthlyBudget)}/month
                {result.detectedKeywords.length > 0 && <> · keywords understood: <em>{result.detectedKeywords.join(", ")}</em></>}
              </p>
            </div>
          </div>

          {result.recommendations.length === 0 && <p className="card p-6 text-sm">No localities in the selected zones. Try clearing the zone filter.</p>}

          <div className="grid gap-4 md:grid-cols-2">
            {result.recommendations.map((r, i) => (
              <article key={r.locality.id} className="card overflow-hidden">
                <div className="flex items-start justify-between gap-3 border-b border-gray-100 p-5">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-gold">#{i + 1} · {r.locality.zone} Lucknow</div>
                    <h3 className="text-lg font-bold text-navy">{r.locality.name}</h3>
                    <p className="mt-1 text-sm text-gray-600">{r.locality.description}</p>
                  </div>
                  <div className="shrink-0 text-center">
                    <div className="grid h-16 w-16 place-items-center rounded-full border-4 border-navy text-xl font-bold text-navy">{Math.round(r.score)}</div>
                    <div className="mt-1 text-[10px] uppercase text-gray-500">Match</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 p-5 text-sm">
                  <div>
                    <div className="text-xs text-gray-500">Est. monthly rent</div>
                    <div className="font-semibold">{formatINR(r.estMonthlyRent.low)} – {formatINR(r.estMonthlyRent.high)}</div>
                    <div className="text-xs text-gray-500">~₹{r.rentPerSqft}/sq ft/month</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Max area in your budget</div>
                    <div className="font-semibold">{r.maxAreaInBudget.toLocaleString("en-IN")} sq ft</div>
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    {[
                      ["Location fit", r.breakdown.locationFit],
                      ["Budget fit", r.breakdown.budgetFit],
                      ["Keyword match", r.breakdown.keywordMatch],
                    ].map(([label, v]) => (
                      <div key={label as string} className="flex items-center gap-2 text-xs">
                        <span className="w-24 text-gray-600">{label}</span>
                        <div className="h-2 flex-1 rounded-full bg-gray-100">
                          <div className="h-2 rounded-full bg-navy" style={{ width: `${v}%` }} />
                        </div>
                        <span className="w-8 text-right">{v}%</span>
                      </div>
                    ))}
                  </div>
                  {r.reasons.length > 0 && (
                    <ul className="col-span-2 space-y-1 text-xs text-green-800">
                      {r.reasons.map((x) => <li key={x}>✓ {x}</li>)}
                    </ul>
                  )}
                  {r.cautions.length > 0 && (
                    <ul className="col-span-2 space-y-1 text-xs text-amber-700">
                      {r.cautions.map((x) => <li key={x}>⚠ {x}</li>)}
                    </ul>
                  )}
                  <div className="col-span-2 text-xs text-gray-500">Near: {r.locality.landmarks.join(" · ")}</div>
                </div>
              </article>
            ))}
          </div>
          <p className="text-xs text-gray-500">
            Rents and area scores are indicative estimates for initial shortlisting only. Our consultants verify availability, actual rents and footfall on the ground before any recommendation is finalised.
          </p>

          <EnquiryForm result={result} />
        </section>
      )}
    </div>
  );
}

function EnquiryForm({ result }: { result: RecommendResult }) {
  const [form, setForm] = useState({ name: "", company: "", phone: "", email: "", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  const shortlist = result.recommendations.slice(0, 3).map((r) => r.locality.name).join(", ");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...form,
        businessType: result.businessType.label,
        budget: result.input.monthlyBudget,
        areaSqft: result.input.areaSqft,
        priorities: result.input.priorities,
        brief: result.input.notes,
        shortlist,
      }),
    });
    if (res.ok) setState("done");
    else { setErr((await res.json().catch(() => ({}))).error || "Something went wrong"); setState("error"); }
  }

  const waText = encodeURIComponent(
    `Hi, I'm ${form.name || "[name]"}${form.company ? ` from ${form.company}` : ""}. Looking for ${result.businessType.label}, ${result.input.areaSqft} sq ft, budget ${formatINR(result.input.monthlyBudget)}/month. Shortlist: ${shortlist}.`,
  );
  const waNumber = BRAND.phone.replace(/\D/g, "");

  if (state === "done")
    return <div className="card border-green-200 bg-green-50 p-6 text-sm text-green-800">Thank you! Our team will contact you shortly with verified options for {shortlist}.</div>;

  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <div>
        <h3 className="text-lg font-bold text-navy">Talk to a consultant</h3>
        <p className="text-sm text-gray-600">Get site visits, verified rents and negotiation support for your shortlist.</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <input className="input" required placeholder="Your name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input" placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
        <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <textarea className="input" placeholder="Anything else we should know?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      {state === "error" && <p className="text-sm text-red-600">{err}</p>}
      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={state === "sending" || !(form.phone || form.email)}>
          {state === "sending" ? "Sending…" : "Request a callback"}
        </button>
        {waNumber && (
          <a className="btn-outline" target="_blank" rel="noreferrer" href={`https://wa.me/${waNumber}?text=${waText}`}>WhatsApp us</a>
        )}
      </div>
    </form>
  );
}
