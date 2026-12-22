"use client";
import { useState } from "react";
import FileDrop from "@/components/FileDrop";
import OutputPanel from "@/components/OutputPanel";
import { useStream } from "@/components/useStream";

export default function EmailsPage() {
  const [text, setText] = useState("");
  const [tone, setTone] = useState("professional and warm");
  const [context, setContext] = useState("");
  const { output, loading, error, run, stop } = useStream("/api/toolkit/email");

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="card space-y-4 p-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Email summary</h1>
          <p className="text-sm text-ink2">Paste a long email or a whole thread (newest or oldest first — both work).</p>
        </div>
        <textarea className="input min-h-72 text-xs" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the email thread here" />
        <FileDrop accept=".eml,.txt,.md,.pdf,.docx" hint=".eml, .txt, PDF or Word" onLoaded={(x) => setText(x.text)} />
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="label">Reply tone</label>
            <select className="input" value={tone} onChange={(e) => setTone(e.target.value)}>
              <option>professional and warm</option>
              <option>formal</option>
              <option>firm — pushing back politely</option>
              <option>short and to the point</option>
              <option>friendly (Hinglish is fine)</option>
            </select>
          </div>
          <div>
            <label className="label">Context (optional)</label>
            <input className="input" value={context} onChange={(e) => setContext(e.target.value)} placeholder="e.g. we want to close by Friday" />
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn flex-1" disabled={!text.trim() || loading} onClick={() => run({ text, tone, context })}>
            {loading ? "Summarising…" : "Summarise email"}
          </button>
          {loading && <button className="btn-outline" onClick={stop}>Stop</button>}
        </div>
      </div>
      <OutputPanel output={output} loading={loading} error={error} empty="The TL;DR, decisions, action items and a draft reply will appear here." />
    </div>
  );
}
