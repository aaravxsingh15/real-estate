"use client";
import { useRef, useState } from "react";
import { extractFile, type Extracted } from "./extract";

export default function FileDrop({ accept, onLoaded, hint }: { accept: string; onLoaded: (x: Extracted) => void; hint: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [over, setOver] = useState(false);

  async function handle(file?: File) {
    if (!file) return;
    setBusy(true);
    setMsg("");
    try {
      const x = await extractFile(file);
      onLoaded(x);
      setMsg(
        x.pdfBase64
          ? `${file.name}: scanned PDF — will be read by AI directly.`
          : `${file.name}: ${x.text.split(/\s+/).length.toLocaleString("en-IN")} words loaded${x.pages ? ` from ${x.pages} pages` : ""}.`,
      );
    } catch (e) {
      setMsg(`Could not read file: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      onClick={() => ref.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files[0]); }}
      className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center text-sm transition ${over ? "border-navy bg-navy/5" : "border-gray-300 hover:border-navy"}`}
    >
      <input ref={ref} type="file" accept={accept} className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
      <div className="text-2xl">⬆️</div>
      <div className="font-medium text-gray-800">{busy ? "Reading file…" : "Drop a file here or click to upload"}</div>
      <div className="text-xs text-gray-500">{hint}</div>
      {msg && <div className="mt-2 text-xs text-navy">{msg}</div>}
    </div>
  );
}
