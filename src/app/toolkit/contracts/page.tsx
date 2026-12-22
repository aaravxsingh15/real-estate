"use client";
import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import OutputPanel from "@/components/OutputPanel";
import { useStream } from "@/components/useStream";
import type { Extracted } from "@/components/extract";

export default function ContractsPage() {
  const [doc, setDoc] = useState<Extracted | null>(null);
  const [text, setText] = useState("");
  const [perspective, setPerspective] = useState("tenant / licensee (our client is taking the space)");
  const [focus, setFocus] = useState("");
  const { output, loading, error, run, stop } = useStream("/api/toolkit/contract");

  const ready = Boolean(doc?.pdfBase64 || text.trim());

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="card space-y-4 p-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Contract summary</h1>
          <p className="text-sm text-ink2">Leases, leave &amp; licence, LOIs, term sheets, sale / development agreements.</p>
        </div>
        <FileDrop
          accept=".pdf,.docx,.txt,.md"
          hint="PDF, Word (.docx) or text"
          onLoaded={(x) => { setDoc(x); setText(x.text); }}
        />
        <div>
          <label className="label">…or paste the contract text</label>
          <textarea className="input min-h-48 font-mono text-xs" value={text} onChange={(e) => { setText(e.target.value); setDoc(null); }} placeholder="Paste clauses here" />
        </div>
        <div>
          <label className="label">We are advising the</label>
          <select className="input" value={perspective} onChange={(e) => setPerspective(e.target.value)}>
            <option>tenant / licensee (our client is taking the space)</option>
            <option>landlord / licensor (our client owns the space)</option>
            <option>buyer</option>
            <option>seller</option>
            <option>neutral — just summarise</option>
          </select>
        </div>
        <div>
          <label className="label">Anything specific to check? (optional)</label>
          <input className="input" value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="e.g. exit options, signage rights, CAM charges" />
        </div>
        <div className="flex gap-2">
          <button className="btn flex-1" disabled={!ready || loading} onClick={() => run({ text, pdfBase64: doc?.pdfBase64, fileName: doc?.fileName, perspective, focus })}>
            {loading ? "Summarising…" : "Summarise contract"}
          </button>
          {loading && <button className="btn-outline" onClick={stop}>Stop</button>}
        </div>
      </div>
      <OutputPanel output={output} loading={loading} error={error} empty="Upload or paste a contract to see the key terms, risks and next steps here." />
    </div>
  );
}
