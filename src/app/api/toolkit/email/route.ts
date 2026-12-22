import { aiEnabled, streamText } from "@/lib/claude";
import { summarizeEmailOffline } from "@/lib/extractive";

export const maxDuration = 300;

const SYSTEM = `You are the executive assistant of a commercial real-estate consultant in Lucknow, India, who advises retailers and corporates on store/office locations, leases and land deals. You turn long emails and email threads into something readable in 30 seconds. Never invent facts; quote figures, dates and names exactly.

Return GitHub-flavoured Markdown:
## TL;DR
Two sentences max.
## Key points
Bullets, grouped by topic if the thread is long. Include every figure (₹, sq ft, dates).
## Decisions made
## Action items
A task list "- [ ] **Owner** — task — due date (if any)". Mark which ones are on us (the consultant).
## Open questions / risks
## Suggested reply
A ready-to-send reply in the requested tone, signed "Regards," with a placeholder name. Keep it concise and professional.`;

export async function POST(req: Request) {
  const { text, tone, context } = (await req.json()) as { text?: string; tone?: string; context?: string };
  if (!text?.trim()) return new Response("No email text provided.", { status: 400 });

  if (!aiEnabled()) {
    return new Response(summarizeEmailOffline(text), { headers: { "content-type": "text/plain; charset=utf-8" } });
  }

  const prompt = `<email_thread>\n${text}\n</email_thread>\n\nReply tone: ${tone || "professional and warm"}.${context ? `\nExtra context from the consultant: ${context}` : ""}\nSummarise this thread.`;
  return new Response(streamText({ system: SYSTEM, content: [{ type: "text", text: prompt }], effort: "medium" }), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-cache" },
  });
}
