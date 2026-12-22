// Offline summariser used when no ANTHROPIC_API_KEY is configured.
// TextRank (graph-based sentence ranking) + rule-based extraction of the
// numbers that matter in real-estate contracts and emails.

const STOP = new Set(
  "the a an and or of to in on for with by at from as is are was were be been this that these those it its shall will may such any all other which who whom under hereby herein thereof said per".split(" "),
);

function sentences(text: string): string[] {
  return text
    .replace(/\r/g, "")
    .split(/(?<!\b(?:Rs|No|Nos|Pvt|Ltd|Mr|Mrs|Ms|Dr|Sr|Co|Cl|viz|vs|etc|approx|Sec|Art|i\.e|e\.g)\.)(?<=[.!?;])\s+(?=[A-Z0-9(“"'])|\n{2,}|\n(?=\s*(?:\d+[.)]|[a-z][.)]|•|-)\s)/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length > 30 && s.length < 600);
}

function words(s: string): string[] {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
}

export function textRank(text: string, k = 8): string[] {
  const sents = sentences(text);
  if (sents.length <= k) return sents;
  const bags = sents.map((s) => new Set(words(s)));
  const n = sents.length;
  const sim: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      let overlap = 0;
      for (const w of bags[i]) if (bags[j].has(w)) overlap++;
      const d = Math.log(bags[i].size + 1) + Math.log(bags[j].size + 1);
      const v = d > 0 ? overlap / d : 0;
      sim[i][j] = sim[j][i] = v;
    }
  const rowSum = sim.map((r) => r.reduce((a, b) => a + b, 0) || 1);
  let score = new Array(n).fill(1 / n);
  for (let it = 0; it < 30; it++) {
    const next = new Array(n).fill(0.15 / n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (sim[j][i]) next[i] += (0.85 * sim[j][i] * score[j]) / rowSum[j];
    score = next;
  }
  return score
    .map((s, i) => ({ s, i }))
    .sort((a, b) => b.s - a.s)
    .slice(0, k)
    .sort((a, b) => a.i - b.i)
    .map(({ i }) => sents[i]);
}

const uniq = (xs: string[], max = 12) => [...new Set(xs.map((x) => x.trim()))].slice(0, max);

function extractFacts(text: string) {
  return {
    amounts: uniq(text.match(/(?:₹|Rs\.?|INR)\s?[\d,]+(?:\.\d+)?(?:\s?(?:lakh|lac|crore|cr|\/-))?|\b[\d,.]+\s?(?:lakh|lac|crore)s?\b/gi) ?? []),
    percentages: uniq(text.match(/\b\d+(?:\.\d+)?\s?(?:%|percent|per cent)/gi) ?? []),
    durations: uniq(text.match(/\b\d+\s?(?:\(\w+\)\s?)?(?:years?|months?|days?|weeks?)\b/gi) ?? []),
    dates: uniq(text.match(/\b\d{1,2}(?:st|nd|rd|th)?[\s\-/.](?:\d{1,2}|jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*)[\s\-/.,]+\d{2,4}\b/gi) ?? []),
    areas: uniq(text.match(/\b[\d,]+(?:\.\d+)?\s?(?:sq\.?\s?ft|square feet|sqft|sq\.?\s?m|square met(?:er|re)s?)/gi) ?? []),
    emails: uniq(text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? []),
  };
}

const CONTRACT_CLAUSES: Array<[string, RegExp]> = [
  ["Rent & payment", /\b(rent|licen[cs]e fee|payable|monthly)\b/i],
  ["Security deposit", /\b(security deposit|interest[- ]free deposit|advance)\b/i],
  ["Escalation", /\b(escalat|increase|enhance)\w*/i],
  ["Lock-in", /\block[- ]?in\b/i],
  ["Term / tenure", /\b(term of|tenure|period of|commencement|renewal|renew)\b/i],
  ["Termination", /\b(terminat|notice period|vacate)\w*/i],
  ["Maintenance / CAM", /\b(maintenance|cam\b|common area|repairs?)\b/i],
  ["Taxes & charges", /\b(gst|property tax|stamp duty|registration|electricity|utilit)\w*/i],
  ["Indemnity & liability", /\b(indemn|liabilit|damages|penalt)\w*/i],
  ["Fit-out / rent-free", /\b(fit[- ]?out|rent[- ]free|possession|handover)\b/i],
  ["Dispute resolution", /\b(arbitrat|jurisdiction|dispute)\w*/i],
];

const EMAIL_ACTION = /\b(please|kindly|request|could you|can you|need to|needs to|must|action|by (?:mon|tue|wed|thu|fri|sat|sun|tomorrow|today|eod|end of)|deadline|asap|follow up|confirm|share|send)\b/i;

export function summarizeContractOffline(text: string): string {
  const facts = extractFacts(text);
  const sents = sentences(text);
  const clauseLines = CONTRACT_CLAUSES.map(([label, re]) => {
    const hit = sents.find((s) => re.test(s));
    return hit ? `| **${label}** | ${hit.slice(0, 280)}${hit.length > 280 ? "…" : ""} |` : `| **${label}** | _Not found — check whether this clause is missing_ |`;
  });
  const missing = CONTRACT_CLAUSES.filter(([, re]) => !sents.some((s) => re.test(s))).map(([l]) => l);

  return [
    "> ⚙️ Offline summary (rule-based + TextRank). Add an `ANTHROPIC_API_KEY` for a full AI legal-style review.",
    "",
    "## Key sentences",
    ...textRank(text, 8).map((s) => `- ${s}`),
    "",
    "## Clause finder",
    "| Clause | Relevant text |",
    "|---|---|",
    ...clauseLines,
    "",
    "## Numbers spotted",
    `- **Amounts:** ${facts.amounts.join(", ") || "—"}`,
    `- **Percentages:** ${facts.percentages.join(", ") || "—"}`,
    `- **Durations:** ${facts.durations.join(", ") || "—"}`,
    `- **Dates:** ${facts.dates.join(", ") || "—"}`,
    `- **Areas:** ${facts.areas.join(", ") || "—"}`,
    "",
    "## Possibly missing clauses",
    missing.length ? missing.map((m) => `- ${m}`).join("\n") : "- None of the standard clauses look missing.",
  ].join("\n");
}

export function summarizeEmailOffline(text: string): string {
  const facts = extractFacts(text);
  const sents = sentences(text);
  const actions = uniq(sents.filter((s) => EMAIL_ACTION.test(s)), 8);
  const questions = uniq(text.split(/\n|(?<=\?)/).map((s) => s.trim()).filter((s) => s.endsWith("?") && s.length > 15), 6);
  return [
    "> ⚙️ Offline summary (rule-based + TextRank). Add an `ANTHROPIC_API_KEY` for AI summaries and reply drafts.",
    "",
    "## Gist",
    ...textRank(text, 5).map((s) => `- ${s}`),
    "",
    "## Likely action items",
    actions.length ? actions.map((a) => `- [ ] ${a}`).join("\n") : "- None detected",
    "",
    "## Open questions",
    questions.length ? questions.map((q) => `- ${q}`).join("\n") : "- None detected",
    "",
    "## Numbers & contacts",
    `- **Amounts:** ${facts.amounts.join(", ") || "—"}`,
    `- **Dates:** ${facts.dates.join(", ") || "—"}`,
    `- **Emails:** ${facts.emails.join(", ") || "—"}`,
  ].join("\n");
}
