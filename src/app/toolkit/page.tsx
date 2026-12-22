import Link from "next/link";

const TOOLS = [
  { href: "/toolkit/contracts", icon: "01 · Contracts", title: "Contract summary", desc: "Upload a lease, LOI or agreement (PDF / Word / text). Get key terms, rent, lock-in, escalation, red flags and next steps." },
  { href: "/toolkit/emails", icon: "02 · Email", title: "Email summary", desc: "Paste a long email or thread. Get the TL;DR, decisions, action items with owners, and a ready-to-send reply." },
  { href: "/toolkit/deck", icon: "03 · Decks", title: "PPT maker", desc: "Turn notes and location data into a branded PowerPoint proposal for a client, in one click." },
  { href: "/#recommend", icon: "04 · Recommender", title: "Location recommender", desc: "The same model your clients use — run it for a client brief and pull the results into a deck." },
];

export default function ToolkitHome() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="headline text-[clamp(32px,3.5vw,48px)] text-ink">Consultant console.</h1>
        <p className="text-sm text-ink2">Private tools for the team. Documents you upload are processed for the summary and are not stored by this app.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {TOOLS.map((t) => (
          <Link key={t.href} href={t.href} className="card p-6 transition hover:-translate-y-0.5 hover:border-accent/50">
            <div className="eyebrow text-[11px]">{t.icon}</div>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-ink">{t.title}</h2>
            <p className="mt-1 text-sm text-ink2">{t.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
