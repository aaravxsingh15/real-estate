import { NextResponse } from "next/server";

// Receives a client's enquiry from the public recommender.
// If LEAD_WEBHOOK_URL is set (Google Apps Script, Zapier, Make, Slack, etc.)
// the lead is forwarded there as JSON so it lands in a sheet / inbox.
export async function POST(req: Request) {
  const lead = await req.json().catch(() => null);
  if (!lead || typeof lead !== "object" || !lead.name || !(lead.phone || lead.email)) {
    return NextResponse.json({ error: "Name and a phone number or email are required." }, { status: 400 });
  }
  const payload = { ...lead, receivedAt: new Date().toISOString(), source: "website-recommender" };
  console.log("[lead]", JSON.stringify(payload));
  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    try {
      await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    } catch (e) {
      console.error("lead webhook failed", e);
    }
  }
  return NextResponse.json({ ok: true, forwarded: Boolean(hook) });
}
