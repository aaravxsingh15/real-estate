import { aiEnabled, streamText } from "@/lib/claude";
import { summarizeContractOffline } from "@/lib/extractive";

export const maxDuration = 300;

const SYSTEM = `You are a senior commercial real-estate consultant and contracts analyst in Lucknow, India, advising retail and corporate clients (e.g. large-format retailers) on leases, leave-and-licence agreements, LOIs/term sheets, development and sale agreements.

Summarise the document for a busy consultant. Be precise: quote exact figures, clause numbers and dates from the document; never invent terms. If something is not in the document, say "Not specified". Use Indian conventions (₹, lakh/crore, sq ft, stamp duty, registration, GST).

Return GitHub-flavoured Markdown with these sections:
## At a glance
3–5 bullet one-line summary (what the document is, parties, property, term, headline rent).
## Key commercial terms
A table: Term | Detail | Clause. Cover: parties, property/address, area (carpet/super/chargeable), rent / licence fee, rent-free / fit-out period, security deposit, escalation, term & renewal, lock-in, CAM/maintenance, taxes (GST, property tax), utilities, stamp duty & registration cost split, permitted use, signage, exclusivity, subletting/assignment, termination & notice.
## Obligations
Two short lists: Landlord / Licensor, and Tenant / Licensee.
## Risks & red flags
Ranked list, each with why it matters for the client and a suggested negotiation position.
## Missing or unclear clauses
## Next steps
Concrete checklist for the consultant.
Keep it tight — the point is that the reader does not have to read the whole contract.`;

export async function POST(req: Request) {
  const body = (await req.json()) as { text?: string; pdfBase64?: string; fileName?: string; perspective?: string; focus?: string };
  const text = (body.text ?? "").trim();
  if (!text && !body.pdfBase64) return new Response("No document provided.", { status: 400 });

  if (!aiEnabled()) {
    if (!text) return new Response("This PDF has no extractable text (scanned?). An ANTHROPIC_API_KEY is needed to read scanned PDFs.", { status: 400 });
    return new Response(summarizeContractOffline(text), { headers: { "content-type": "text/plain; charset=utf-8" } });
  }

  const instructions = `Document: ${body.fileName || "pasted text"}
We are advising the: ${body.perspective || "tenant / licensee"}.
${body.focus ? `Pay special attention to: ${body.focus}` : ""}
Summarise the document above.`;

  const content = body.pdfBase64
    ? [
        { type: "document" as const, source: { type: "base64" as const, media_type: "application/pdf" as const, data: body.pdfBase64 } },
        { type: "text" as const, text: instructions },
      ]
    : [{ type: "text" as const, text: `<document>\n${text}\n</document>\n\n${instructions}` }];

  return new Response(streamText({ system: SYSTEM, content, effort: "high" }), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-cache" },
  });
}
