"use client";
import { useCallback, useRef, useState } from "react";

/** POSTs JSON and appends the streamed text response as it arrives. */
export function useStream(url: string) {
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(
    async (body: unknown) => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setOutput("");
      setError("");
      setLoading(true);
      try {
        const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ac.signal });
        if (res.status === 401) { window.location.href = "/toolkit/login"; return; }
        if (!res.ok || !res.body) { setError((await res.text()) || `Request failed (${res.status})`); return; }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          setOutput((o) => o + dec.decode(value, { stream: true }));
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [url],
  );

  const stop = () => abortRef.current?.abort();
  return { output, loading, error, run, stop, setOutput };
}
