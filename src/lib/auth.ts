// Tiny password gate for the consultant toolkit. Works in Edge middleware and
// Node routes (Web Crypto only). The cookie holds an HMAC of a fixed label
// keyed by ADMIN_PASSWORD, so changing the password logs everyone out.
export const AUTH_COOKIE = "toolkit_auth";

export async function expectedToken(): Promise<string | null> {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("toolkit-session-v1"));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function isValidToken(token: string | undefined): Promise<boolean> {
  const exp = await expectedToken();
  if (!exp || !token || token.length !== exp.length) return false;
  let diff = 0;
  for (let i = 0; i < exp.length; i++) diff |= exp.charCodeAt(i) ^ token.charCodeAt(i);
  return diff === 0;
}
