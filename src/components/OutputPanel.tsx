"use client";
import Markdown from "./Markdown";

export default function OutputPanel({ output, loading, error, empty }: { output: string; loading: boolean; error: string; empty: string }) {
  const copy = () => navigator.clipboard.writeText(output);
  const download = () => {
    const url = URL.createObjectURL(new Blob([output], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "summary.md";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="card min-h-[420px] p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold tracking-tight text-ink">Summary</h2>
        {output && !loading && (
          <div className="flex gap-2">
            <button onClick={copy} className="btn-outline px-3 py-1 text-xs">Copy</button>
            <button onClick={download} className="btn-outline px-3 py-1 text-xs">Download .md</button>
            <button onClick={() => window.print()} className="btn-outline px-3 py-1 text-xs">Print / PDF</button>
          </div>
        )}
      </div>
      {error && <p className="rounded-lg bg-crit/10 p-3 text-sm text-crit">{error}</p>}
      {!output && !error && (
        <p className="text-sm text-ink3">{loading ? "Reading and summarising… this can take 20–60 seconds for long documents." : empty}</p>
      )}
      {output && <Markdown text={output} />}
      {loading && output && <span className="inline-block h-4 w-2 animate-pulse bg-accent align-middle" />}
    </div>
  );
}
