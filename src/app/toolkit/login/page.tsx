"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const next = useSearchParams().get("next") || "/toolkit";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
    setLoading(false);
    if (res.ok) window.location.href = next.startsWith("/") ? next : "/toolkit";
    else setError((await res.json().catch(() => ({}))).error || "Login failed");
  }

  return (
    <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Consultant toolkit</h1>
        <p className="text-sm text-ink2">Private area for the firm&apos;s team.</p>
      </div>
      <input className="input" type="password" autoFocus placeholder="Team password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="text-sm text-crit">{error}</p>}
      <button className="btn w-full" disabled={loading || !password}>{loading ? "Checking…" : "Log in"}</button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
