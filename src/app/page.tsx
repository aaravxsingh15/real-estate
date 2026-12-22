import Link from "next/link";
import Recommender from "@/components/Recommender";
import PointCloud from "@/components/PointCloud";
import { Logo } from "@/components/SiteNav";
import { LOCALITIES } from "@/data/localities";
import { BRAND } from "@/lib/brand";

const STEPS = [
  {
    n: "01",
    tag: "Brief",
    title: ["Any format.", "Any budget."],
    body: "Hypermarket, showroom, café, office or warehouse. Type the requirement in plain words — budget, size, customers — and the model reads the keywords.",
    stat: "“25 lakh, 30,000 sq ft, parking” → parsed in < 1 s",
  },
  {
    n: "02",
    tag: "Score",
    title: ["Nine factors,", "weighted for you."],
    body: "Footfall, catchment, affluence, connectivity, competition, growth, parking and large-plot availability — re-weighted for your format and priorities.",
    stat: `${LOCALITIES.length} micro-markets × 9 factors scored per brief`,
  },
  {
    n: "03",
    tag: "Fit",
    title: ["Rent that", "fits the budget."],
    body: "Estimated rent is checked against your budget on a logistic curve, big-box needs are matched to land availability, and every score comes with its reasons.",
    stat: "Max area within budget shown for every location",
  },
  {
    n: "04",
    tag: "Verify",
    title: ["Walked, measured,", "negotiated."],
    body: `The shortlist goes to ${BRAND.firm}'s team in ${BRAND.city} for site visits, verified rents, legal checks and lease negotiation.`,
    stat: "From shortlist to signed LOI with one team",
  },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section id="overview" className="relative overflow-hidden bg-[#030404]">
        <div className="relative z-10 mx-auto max-w-[1200px] px-[max(16px,4vw)] pt-20 text-center md:pt-24">
          <h1 className="select-none">
            <span className="deva block text-[clamp(64px,11vw,150px)] font-semibold leading-[1.05] text-ink">लखनऊ</span>
            <span className="display mt-1 block text-[clamp(52px,9.5vw,124px)] text-[#8d9598]">SiteSense Lucknow</span>
          </h1>
          <p className="mx-auto mt-6 max-w-[740px] text-[clamp(17px,1.6vw,21px)] leading-relaxed text-ink2">
            Tell us your budget, size and customers. We turn it into a ranked, explained shortlist of Lucknow locations for your next store,
            office or warehouse.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
            <a href="#recommend" className="btn px-6 py-3 text-[15px]">Find my location</a>
            <Link href="/toolkit" className="link-accent text-[15px]">Open the consultant console <span aria-hidden>›</span></Link>
          </div>
        </div>
        <div className="relative h-[440px] md:h-[520px]">
          <PointCloud />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#030404] to-transparent" />
          <span className="mono-label absolute bottom-6 left-[max(16px,4vw)]">Lucknow · {LOCALITIES.length} micro-markets</span>
          <span className="mono-label absolute right-[max(16px,4vw)] bottom-6">Drag to orbit</span>
        </div>
      </section>

      {/* STATS (light band) */}
      <section className="bg-paper text-paper-ink">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 px-[max(16px,4vw)] md:grid-cols-4">
          {[
            [String(LOCALITIES.length), "Micro-markets", "From Hazratganj to the Shaheed Path corridor."],
            ["9", "Factors", "Footfall, catchment, rent, competition, growth and more."],
            ["11", "Formats", "Hypermarket to warehouse, café to corporate office."],
            ["< 1 min", "To a shortlist", "Ranked, explained, ready to discuss."],
          ].map(([v, l, d], i) => (
            <div key={l} className={`py-10 pr-6 ${i > 0 ? "md:border-l md:border-paper-line md:pl-8" : ""} ${i % 2 ? "border-l border-paper-line pl-6 md:pl-8" : ""}`}>
              <div className="headline text-[clamp(36px,4vw,52px)]">{v}</div>
              <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent-deep">{l}</div>
              <p className="mt-2 text-sm text-paper-ink2">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="grid-bg scroll-mt-14 border-b border-line">
        <div className="mx-auto max-w-[1200px] px-[max(16px,4vw)] py-24">
          <div className="flex items-end justify-between">
            <h2 className="headline text-[clamp(26px,2.6vw,34px)]">From brief to shortlist.</h2>
            <span className="mono-label hidden md:block">Stages 01 — 04</span>
          </div>
          <div className="mt-16 grid gap-x-16 gap-y-20 md:grid-cols-2">
            {STEPS.map((s) => (
              <div key={s.n} className="max-w-[480px]">
                <div className="eyebrow">{s.n} · {s.tag}</div>
                <h3 className="headline mt-4 text-[clamp(36px,4vw,56px)]">
                  {s.title[0]}<br />{s.title[1]}
                </h3>
                <p className="mt-4 text-[16px] leading-relaxed text-ink2">{s.body}</p>
                <div className="mt-5 border-t border-line pt-4 font-mono text-[13px] text-ink">{s.stat}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RECOMMENDER */}
      <section id="recommend" className="scroll-mt-14 bg-[#030404]">
        <div className="mx-auto max-w-[1200px] px-[max(16px,4vw)] py-24">
          <div className="mb-12 max-w-[720px]">
            <div className="eyebrow">The recommender</div>
            <h2 className="headline mt-4 text-[clamp(40px,5vw,72px)]">Where should you open next?</h2>
            <p className="mt-4 text-lg text-ink2">Describe the requirement or fill the form. Results appear instantly, with the reasons behind every score.</p>
          </div>
          <Recommender />
        </div>
      </section>

      {/* PRINCIPLE (light) */}
      <section id="principle" className="scroll-mt-14 bg-paper text-paper-ink">
        <div className="mx-auto max-w-[1200px] px-[max(16px,4vw)] py-28">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent-deep">The one rule</div>
          <p className="headline mt-6 max-w-[1000px] text-[clamp(32px,4.2vw,60px)]">
            Every score is <span className="text-accent-deep">explained.</span> Footfall, catchment, rent and competition are weighed in the open,
            <span className="text-paper-ink3"> and nothing reaches a client until it has been verified on the ground.</span>
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-[max(16px,4vw)] py-24 md:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="eyebrow">For the team</div>
            <h2 className="headline mt-4 text-[clamp(36px,4vw,56px)]">The consultant console.</h2>
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {[
                ["Contracts", "Lease, LOI and agreement summaries", "Key terms, red flags, missing clauses"],
                ["Email", "Long threads in thirty seconds", "Decisions, action items, draft reply"],
                ["Decks", "Client proposals in one click", "Branded .pptx with location comparison"],
              ].map(([k, v, s]) => (
                <div key={k} className="grid grid-cols-[110px_1fr] gap-4 py-4">
                  <dt className="mono-label pt-0.5">{k}</dt>
                  <dd>
                    <div className="text-sm text-ink">{v}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-ink3">{s}</div>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="card flex flex-col items-center p-10 text-center">
            <div className="scale-[2]"><Logo /></div>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">{BRAND.firm} console</h3>
            <p className="mt-2 max-w-[280px] text-sm text-ink2">Private to the team. Documents are processed for the summary and never stored.</p>
            <Link href="/toolkit" className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-[#03201f] transition hover:brightness-110">
              Open the console
            </Link>
            <span className="mono-label mt-4">Team login required</span>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mx-auto max-w-[1200px] px-[max(16px,4vw)] pt-20 pb-10">
        <div className="deva text-[clamp(72px,12vw,160px)] font-semibold leading-none text-ink/90">लखनऊ</div>
        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-line pt-6 font-mono text-[11px] text-ink3 md:flex-row">
          <span>
            {BRAND.product} · {BRAND.firm} · {BRAND.city}
            {BRAND.phone && <> · {BRAND.phone}</>}
            {BRAND.email && <> · {BRAND.email}</>}
          </span>
          <nav className="flex flex-wrap gap-5">
            <a href="#overview" className="hover:text-ink">Overview</a>
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#recommend" className="hover:text-ink">Recommender</a>
            <a href="#principle" className="hover:text-ink">Principle</a>
            <Link href="/toolkit" className="hover:text-ink">Console</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
