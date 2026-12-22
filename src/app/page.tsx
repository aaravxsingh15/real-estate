import Recommender from "@/components/Recommender";
import { LOCALITIES } from "@/data/localities";
import { BRAND } from "@/lib/brand";

export default function Home() {
  return (
    <>
      <section className="bg-navy text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gold">Retail & commercial location advisory · Lucknow</p>
            <h1 className="text-4xl font-bold leading-tight md:text-5xl">Find the right location for your next store, office or warehouse.</h1>
            <p className="mt-4 max-w-xl text-gray-300">
              Tell us your budget, size and customers. Our location model scores {LOCALITIES.length} Lucknow micro-markets on footfall, catchment,
              connectivity, competition, growth and rent — then {BRAND.firm} verifies the shortlist on the ground.
            </p>
            <a href="#recommend" className="mt-6 inline-block rounded-lg bg-gold px-5 py-3 font-semibold text-navy hover:brightness-110">Get recommendations</a>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            {[
              [String(LOCALITIES.length), "micro-markets modelled"],
              ["9", "location factors scored"],
              ["11", "business formats"],
              ["< 1 min", "to a shortlist"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl border border-white/15 bg-white/5 p-4">
                <div className="text-2xl font-bold text-gold">{v}</div>
                <div className="text-xs text-gray-300">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="recommend" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-10">
        <Recommender />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["1. Share your brief", "Budget, size, format and who your customers are — in plain words or the form."],
            ["2. Model shortlists", "Each locality is scored on 9 factors weighted for your business type and priorities."],
            ["3. We verify & negotiate", "Site visits, verified rents, legal checks and lease negotiation by our team."],
          ].map(([t, d]) => (
            <div key={t} className="card p-5">
              <h3 className="font-bold text-navy">{t}</h3>
              <p className="mt-1 text-sm text-gray-600">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
