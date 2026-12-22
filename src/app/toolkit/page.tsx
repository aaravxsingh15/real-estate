import Link from "next/link";

const TOOLS = [
  { href: "/toolkit/contracts", icon: "📄", title: "Contract summary", desc: "Upload a lease, LOI or agreement (PDF / Word / text). Get key terms, rent, lock-in, escalation, red flags and next steps." },
  { href: "/toolkit/emails", icon: "✉️", title: "Email summary", desc: "Paste a long email or thread. Get the TL;DR, decisions, action items with owners, and a ready-to-send reply." },
  { href: "/toolkit/deck", icon: "📊", title: "PPT maker", desc: "Turn notes and location data into a branded PowerPoint proposal for a client, in one click." },
  { href: "/#recommend", icon: "📍", title: "Location recommender", desc: "The same model your clients use — run it for a client brief and pull the results into a deck." },
];

export default function ToolkitHome() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Consultant toolkit</h1>
        <p className="text-sm text-gray-600">Private tools for the team. Documents you upload are processed for the summary and are not stored by this app.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {TOOLS.map((t) => (
          <Link key={t.href} href={t.href} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="text-3xl">{t.icon}</div>
            <h2 className="mt-2 text-lg font-bold text-navy">{t.title}</h2>
            <p className="mt-1 text-sm text-gray-600">{t.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
