// Location recommendation model.
//
// A transparent, explainable scoring model (no black box) built from:
//  1. Business-type profiles: learned-style feature weights per business category.
//  2. Priority boosts: the client's stated priorities shift those weights.
//  3. Keyword intent: free text is tokenised and mapped onto feature boosts,
//     and TF-IDF cosine similarity is computed against each locality's profile.
//  4. Budget fit: a logistic curve on (estimated rent / budget).
//  5. Large-format gating: big-box requirements are discounted where large
//     plots are scarce.
// Every score comes with the reasons that produced it, so the consultant can
// defend each recommendation in front of a client.

import { LOCALITIES, type Locality } from "@/data/localities";

export type FeatureKey =
  | "footfall"
  | "affluence"
  | "residential"
  | "connectivity"
  | "commercialMaturity"
  | "lowCompetition"
  | "growth"
  | "parking"
  | "largeFormat";

export const FEATURE_LABELS: Record<FeatureKey, string> = {
  footfall: "High footfall",
  affluence: "Affluent catchment",
  residential: "Dense family catchment",
  connectivity: "Metro / highway access",
  commercialMaturity: "Established commercial hub",
  lowCompetition: "Low competition",
  growth: "Future growth",
  parking: "Parking & truck access",
  largeFormat: "Large plots available",
};

export type BusinessType = {
  id: string;
  label: string;
  rentKind: "retail" | "office" | "warehouse";
  typicalArea: number; // sq ft
  keywords: string[];
  weights: Record<FeatureKey, number>;
};

export const BUSINESS_TYPES: BusinessType[] = [
  {
    id: "hypermarket",
    label: "Supermarket / Hypermarket (DMart-style value retail)",
    rentKind: "retail",
    typicalArea: 30000,
    keywords: ["supermarket", "hypermarket", "grocery", "family", "value", "large format", "parking"],
    weights: { footfall: 0.6, affluence: 0.5, residential: 1.0, connectivity: 0.7, commercialMaturity: 0.2, lowCompetition: 0.6, growth: 0.7, parking: 0.9, largeFormat: 1.0 },
  },
  {
    id: "neighbourhood-grocery",
    label: "Neighbourhood grocery / convenience store",
    rentKind: "retail",
    typicalArea: 2500,
    keywords: ["grocery", "supermarket", "family", "residential"],
    weights: { footfall: 0.6, affluence: 0.3, residential: 1.0, connectivity: 0.3, commercialMaturity: 0.3, lowCompetition: 0.7, growth: 0.4, parking: 0.3, largeFormat: 0 },
  },
  {
    id: "apparel",
    label: "Fashion / apparel / lifestyle store",
    rentKind: "retail",
    typicalArea: 4000,
    keywords: ["apparel", "brand", "high street", "mall", "premium", "fashion"],
    weights: { footfall: 1.0, affluence: 0.8, residential: 0.4, connectivity: 0.6, commercialMaturity: 0.9, lowCompetition: 0.1, growth: 0.3, parking: 0.4, largeFormat: 0 },
  },
  {
    id: "restaurant",
    label: "Restaurant / QSR / café",
    rentKind: "retail",
    typicalArea: 2000,
    keywords: ["restaurant", "cafe", "qsr", "food", "corporate", "students"],
    weights: { footfall: 1.0, affluence: 0.8, residential: 0.5, connectivity: 0.5, commercialMaturity: 0.7, lowCompetition: 0.3, growth: 0.3, parking: 0.5, largeFormat: 0 },
  },
  {
    id: "showroom",
    label: "Showroom (auto / electronics / furniture)",
    rentKind: "retail",
    typicalArea: 8000,
    keywords: ["showroom", "auto", "electronics", "highway", "parking", "flagship"],
    weights: { footfall: 0.5, affluence: 0.9, residential: 0.3, connectivity: 1.0, commercialMaturity: 0.5, lowCompetition: 0.4, growth: 0.6, parking: 0.9, largeFormat: 0.6 },
  },
  {
    id: "office",
    label: "Corporate office / co-working",
    rentKind: "office",
    typicalArea: 5000,
    keywords: ["office", "corporate", "it", "metro", "commercial"],
    weights: { footfall: 0.2, affluence: 0.5, residential: 0.2, connectivity: 1.0, commercialMaturity: 0.9, lowCompetition: 0.1, growth: 0.5, parking: 0.7, largeFormat: 0 },
  },
  {
    id: "warehouse",
    label: "Warehouse / logistics / distribution",
    rentKind: "warehouse",
    typicalArea: 40000,
    keywords: ["warehouse", "logistics", "distribution", "highway", "industrial"],
    weights: { footfall: 0, affluence: 0, residential: 0, connectivity: 1.0, commercialMaturity: 0.2, lowCompetition: 0.3, growth: 0.4, parking: 1.0, largeFormat: 1.0 },
  },
  {
    id: "healthcare",
    label: "Clinic / diagnostic centre / pharmacy",
    rentKind: "retail",
    typicalArea: 2500,
    keywords: ["clinic", "hospital", "pharmacy", "family", "diagnostic"],
    weights: { footfall: 0.5, affluence: 0.6, residential: 0.9, connectivity: 0.6, commercialMaturity: 0.4, lowCompetition: 0.6, growth: 0.4, parking: 0.6, largeFormat: 0 },
  },
  {
    id: "education",
    label: "Coaching / education / training centre",
    rentKind: "office",
    typicalArea: 3000,
    keywords: ["coaching", "education", "students", "school", "metro"],
    weights: { footfall: 0.5, affluence: 0.4, residential: 0.9, connectivity: 0.9, commercialMaturity: 0.4, lowCompetition: 0.5, growth: 0.4, parking: 0.3, largeFormat: 0 },
  },
  {
    id: "fitness",
    label: "Gym / salon / wellness",
    rentKind: "retail",
    typicalArea: 3500,
    keywords: ["gym", "salon", "wellness", "affluent", "family"],
    weights: { footfall: 0.5, affluence: 0.9, residential: 0.9, connectivity: 0.4, commercialMaturity: 0.4, lowCompetition: 0.6, growth: 0.4, parking: 0.6, largeFormat: 0 },
  },
  {
    id: "bank",
    label: "Bank branch / financial services",
    rentKind: "retail",
    typicalArea: 2500,
    keywords: ["bank", "commercial", "office", "residential"],
    weights: { footfall: 0.7, affluence: 0.7, residential: 0.7, connectivity: 0.6, commercialMaturity: 0.8, lowCompetition: 0.3, growth: 0.4, parking: 0.5, largeFormat: 0 },
  },
];

// Free-text keyword → feature boost lexicon (the "keyword understanding" layer).
const KEYWORD_FEATURE_MAP: Array<[RegExp, FeatureKey, number]> = [
  [/foot ?fall|crowd|busy|traffic|walk[- ]?in|high street/i, "footfall", 0.6],
  [/premium|luxury|affluent|rich|upscale|high[- ]income|posh/i, "affluence", 0.7],
  [/family|families|residential|household|society|societies|apartment|colony/i, "residential", 0.7],
  [/metro|highway|connect|access|arterial|airport|station|transit/i, "connectivity", 0.6],
  [/established|prime|cbd|commercial hub|central/i, "commercialMaturity", 0.5],
  [/less competition|low competition|no competition|untapped|white ?space|first mover/i, "lowCompetition", 0.8],
  [/growth|upcoming|future|develop|appreciat|new area|emerging|expansion/i, "growth", 0.7],
  [/parking|truck|loading|unloading|wide road|frontage/i, "parking", 0.7],
  [/large format|big box|standalone|plot|acre|ground floor.*big|hyper/i, "largeFormat", 0.7],
  [/value|budget|affordable|middle class|cheap|low cost|economical/i, "residential", 0.3],
];

export const PRIORITY_OPTIONS: Array<{ id: FeatureKey; label: string }> = (
  Object.keys(FEATURE_LABELS) as FeatureKey[]
).map((id) => ({ id, label: FEATURE_LABELS[id] }));

export type RecommendInput = {
  businessTypeId: string;
  monthlyBudget: number; // ₹ per month for rent
  areaSqft: number;
  priorities: FeatureKey[];
  zones?: string[];
  notes?: string;
};

export type Recommendation = {
  locality: Locality;
  score: number;
  breakdown: { locationFit: number; keywordMatch: number; budgetFit: number; formatFactor: number };
  estMonthlyRent: { low: number; mid: number; high: number };
  rentPerSqft: number;
  maxAreaInBudget: number;
  reasons: string[];
  cautions: string[];
  featureScores: Array<{ key: FeatureKey; label: string; value: number }>;
};

export type RecommendResult = {
  businessType: BusinessType;
  input: RecommendInput;
  appliedWeights: Record<FeatureKey, number>;
  detectedKeywords: string[];
  recommendations: Recommendation[];
};

// ---------- text utilities (tokeniser + TF-IDF) ----------

const STOP = new Set(
  "a an and are as at be by for from has have i in is it its of on or our the to we with want need looking near around area areas location store shop space sq ft sqft lucknow budget rent per month".split(" "),
);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

function localityDoc(l: Locality): string[] {
  return tokenize([l.name, l.zone, l.description, l.landmarks.join(" "), l.tags.join(" "), l.tags.join(" ")].join(" "));
}

const DOCS = LOCALITIES.map(localityDoc);
const IDF: Map<string, number> = (() => {
  const df = new Map<string, number>();
  for (const d of DOCS) for (const t of new Set(d)) df.set(t, (df.get(t) ?? 0) + 1);
  const idf = new Map<string, number>();
  for (const [t, n] of df) idf.set(t, Math.log((1 + DOCS.length) / (1 + n)) + 1);
  return idf;
})();

function tfidf(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  const v = new Map<string, number>();
  for (const [t, n] of tf) v.set(t, n * (IDF.get(t) ?? 0));
  return v;
}

function cosine(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0, na = 0, nb = 0;
  for (const [, x] of a) na += x * x;
  for (const [, y] of b) nb += y * y;
  for (const [t, x] of a) dot += x * (b.get(t) ?? 0);
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

const DOC_VECTORS = DOCS.map(tfidf);

// ---------- requirement parsing from free text ----------

/** Pull budget (₹/month) and area (sq ft) out of a free-text brief, e.g.
 *  "need 25,000 sq ft, budget 18 lakh per month near Gomti Nagar". */
export function parseBrief(text: string): { monthlyBudget?: number; areaSqft?: number; businessTypeId?: string } {
  const out: { monthlyBudget?: number; areaSqft?: number; businessTypeId?: string } = {};
  const t = text.toLowerCase().replace(/,/g, "");

  const area = t.match(/(\d+(?:\.\d+)?)\s*(k)?\s*(?:sq\.?\s*ft|sqft|square feet|sq feet|sft)/);
  if (area) out.areaSqft = Math.round(parseFloat(area[1]) * (area[2] ? 1000 : 1));

  const money = t.match(/(?:₹|rs\.?|inr|budget(?: of| is)?)\s*(\d+(?:\.\d+)?)\s*(lakh|lac|l\b|crore|cr\b|k\b|thousand)?/) ??
    t.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|crore|cr)\b/);
  if (money) {
    const n = parseFloat(money[1]);
    const unit = money[2] ?? "";
    const mult = /lakh|lac|^l$/.test(unit) ? 1e5 : /crore|cr/.test(unit) ? 1e7 : /k|thousand/.test(unit) ? 1e3 : 1;
    out.monthlyBudget = Math.round(n * mult);
  }

  let best: { id: string; hits: number } | undefined;
  for (const b of BUSINESS_TYPES) {
    const hits = b.keywords.filter((k) => t.includes(k)).length + (t.includes(b.id) ? 2 : 0);
    if (hits > 0 && (!best || hits > best.hits)) best = { id: b.id, hits };
  }
  if (/d-?mart|big bazaar|reliance smart|vishal mega|more retail/.test(t)) best = { id: "hypermarket", hits: 99 };
  if (best) out.businessTypeId = best.id;
  return out;
}

// ---------- the model ----------

function featureValue(l: Locality, k: FeatureKey): number {
  if (k === "lowCompetition") return 1 - l.competition / 10;
  return (l[k] as number) / 10;
}

const logistic = (x: number) => 1 / (1 + Math.exp(-x));

export function recommend(input: RecommendInput, topN = 6): RecommendResult {
  const bt = BUSINESS_TYPES.find((b) => b.id === input.businessTypeId) ?? BUSINESS_TYPES[0];
  const weights = { ...bt.weights };
  const detected: string[] = [];

  for (const p of input.priorities) weights[p] = (weights[p] ?? 0) + 0.6;

  const notes = input.notes ?? "";
  for (const [re, key, boost] of KEYWORD_FEATURE_MAP) {
    const m = notes.match(re);
    if (m) {
      weights[key] = Math.max(-1, (weights[key] ?? 0) + boost);
      detected.push(m[0].toLowerCase());
    }
  }

  const queryVec = tfidf(tokenize([bt.keywords.join(" "), notes].join(" ")));
  const totalW = (Object.values(weights) as number[]).reduce((s, w) => s + Math.abs(w), 0) || 1;
  const area = Math.max(100, input.areaSqft || bt.typicalArea);
  const budget = Math.max(1, input.monthlyBudget);

  const candidates = LOCALITIES.map((l, i) => ({ l, i })).filter(
    ({ l }) => !input.zones?.length || input.zones.includes(l.zone),
  );

  const recs: Recommendation[] = candidates
    .map(({ l, i }) => {
      const rentPerSqft = l.rent[bt.rentKind] || l.rent.retail * (bt.rentKind === "warehouse" ? 0.35 : 0.6);

      const contributions = (Object.keys(weights) as FeatureKey[]).map((k) => ({
        key: k,
        value: featureValue(l, k),
        contrib: weights[k] * featureValue(l, k),
      }));
      const locationFit = Math.max(0, contributions.reduce((s, c) => s + c.contrib, 0) / totalW);

      const keywordMatch = cosine(queryVec, DOC_VECTORS[i]);

      const mid = rentPerSqft * area;
      const ratio = mid / budget;
      const budgetFit = ratio <= 1 ? 1 : logistic(-9 * (ratio - 1.2));

      // Large-format gate: big boxes need big plots.
      let formatFactor = area >= 15000 ? 0.35 + 0.65 * (l.largeFormat / 10) : 1;
      // Customer-facing gate: shops need shoppers (either walk-by footfall or a resident catchment).
      if (bt.rentKind === "retail") formatFactor *= 0.5 + 0.5 * (Math.max(l.residential, l.footfall) / 10);

      const score = 100 * (0.6 * locationFit + 0.15 * Math.min(1, keywordMatch * 2) + 0.25 * budgetFit) * formatFactor;

      const reasons = contributions
        .filter((c) => weights[c.key] > 0 && c.value >= 0.65)
        .sort((a, b) => b.contrib - a.contrib)
        .slice(0, 3)
        .map((c) => `${FEATURE_LABELS[c.key]} (${(c.value * 10).toFixed(1)}/10)`);
      if (ratio <= 0.85) reasons.push(`Comfortably within budget (~${Math.round(ratio * 100)}% of budget)`);

      const cautions: string[] = [];
      if (ratio > 1.05) cautions.push(`Estimated rent is ~${Math.round((ratio - 1) * 100)}% over budget`);
      if (l.competition >= 8 && weights.lowCompetition > 0.2) cautions.push("Crowded market — many similar businesses nearby");
      if (l.parking <= 3 && weights.parking > 0.3) cautions.push("Parking / loading access is difficult");
      if (area >= 15000 && l.largeFormat <= 4) cautions.push(`Large ${area.toLocaleString("en-IN")} sq ft spaces are scarce here`);
      if (l.growth <= 4) cautions.push("Mature area — limited future appreciation");

      return {
        locality: l,
        score: Math.round(score * 10) / 10,
        breakdown: {
          locationFit: Math.round(locationFit * 100),
          keywordMatch: Math.round(Math.min(1, keywordMatch * 2) * 100),
          budgetFit: Math.round(budgetFit * 100),
          formatFactor: Math.round(formatFactor * 100),
        },
        estMonthlyRent: { low: Math.round(mid * 0.85), mid: Math.round(mid), high: Math.round(mid * 1.15) },
        rentPerSqft,
        maxAreaInBudget: Math.floor(budget / rentPerSqft / 100) * 100,
        reasons,
        cautions,
        featureScores: (Object.keys(FEATURE_LABELS) as FeatureKey[]).map((k) => ({
          key: k,
          label: FEATURE_LABELS[k],
          value: Math.round(featureValue(l, k) * 100),
        })),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);

  return { businessType: bt, input: { ...input, areaSqft: area }, appliedWeights: weights, detectedKeywords: [...new Set(detected)], recommendations: recs };
}

export function formatINR(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}
