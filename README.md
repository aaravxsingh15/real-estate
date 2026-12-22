# SiteSense Lucknow

Location advisory website for a commercial real-estate consulting firm in Gomti Nagar, Lucknow.

## What's inside

### 1. Public: Location Recommender (`/`)
Clients describe their requirement (in plain words or via the form): business type, monthly rent budget, area, priorities, preferred zones.
The model scores 20 Lucknow micro-markets and returns a ranked, explained shortlist with estimated rent, max area within budget, strengths and cautions. Clients can then request a callback (or WhatsApp).

**How the model works** (`src/lib/recommender.ts`):
- **Keyword understanding**: pulls budget (`25 lakh`, `₹3.5 cr`), area (`30,000 sq ft`) and business type (`DMart`, `warehouse`, `cafe`…) out of free text, and maps phrases like *"less competition"*, *"parking"*, *"upcoming area"* onto factor weights.
- **Business-type profiles**: 11 formats (hypermarket, apparel, QSR, office, warehouse, clinic…), each with its own weights across 9 factors (footfall, affluence, family catchment, connectivity, commercial maturity, competition, growth, parking, large-plot availability).
- **TF-IDF cosine similarity** between the client brief and each locality's profile.
- **Budget fit**: logistic curve on estimated rent ÷ budget.
- **Gates**: big-box formats are discounted where large plots are scarce; shops are discounted where there are no shoppers.

**Edit the data**: `src/data/localities.ts`. The rents and scores in it are *indicative starting values only*. Replace them with the firm's real numbers (recent deals, broker quotes, footfall counts); the model picks the new values up automatically.

### 2. Private: Consultant Toolkit (`/toolkit`, password protected)
- **Contract summary**: upload a PDF, Word or text lease/LOI/agreement. You get key commercial terms (rent, deposit, escalation, lock-in, CAM, stamp duty…), obligations, ranked red flags with negotiation positions, missing clauses and next steps.
- **Email summary**: paste a thread. You get a TL;DR, decisions, action items with owners, open questions and a ready-to-send reply in the tone you pick.
- **PPT maker**: notes plus an optional location comparison become a branded `.pptx` deck. You can edit the slides in the browser before downloading.

With `ANTHROPIC_API_KEY` set, summaries and decks are written by Claude. Without it, the toolkit falls back to offline summaries (TextRank, clause finder, number extraction) and builds decks from `# Slide title` notes.

## Deploy on Vercel
1. Import this GitHub repo in Vercel (framework: Next.js, no settings to change).
2. Add the environment variables from `.env.example`. At minimum set `ADMIN_PASSWORD`; add `ANTHROPIC_API_KEY` for AI features (get a key at https://platform.claude.com).
3. Deploy. Changing env vars requires a redeploy.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
```

## Notes
- Uploaded documents are read in the browser and sent only to the summary endpoint; nothing is stored.
- Vercel limits request bodies to ~4.5 MB. Text PDFs of any size work because text is extracted in the browser. Scanned (image) PDFs are sent as-is up to 3 MB.
- Leads are logged in Vercel function logs and forwarded to `LEAD_WEBHOOK_URL` if set. Adding a database (e.g. Vercel Postgres/Neon) for a leads dashboard is a natural next step.
