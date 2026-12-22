import Anthropic from "@anthropic-ai/sdk";

// Model is configurable from Vercel env vars; defaults to Claude Opus 5.6.
export const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-6";

export const aiEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

let client: Anthropic | null = null;
export function getClient(): Anthropic {
  if (!client) client = new Anthropic();
  return client;
}

type Content = Anthropic.Beta.Messages.BetaContentBlockParam[];

/**
 * Streams Claude's answer as plain text chunks (a web ReadableStream), so the
 * UI shows the summary as it is written and long contracts don't time out.
 * Server-side refusal fallbacks are on: if the main model declines, the API
 * retries on a fallback model inside the same call.
 */
export function streamText(opts: {
  system: string;
  content: Content;
  maxTokens?: number;
  effort?: "low" | "medium" | "high";
}): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        const stream = getClient().beta.messages.stream({
          model: MODEL,
          max_tokens: opts.maxTokens ?? 32000,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          thinking: { type: "adaptive" },
          output_config: { effort: opts.effort ?? "medium" },
          system: opts.system,
          messages: [{ role: "user", content: opts.content }],
        });
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(enc.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(enc.encode("\n\n> The AI declined to process this document. Please review it manually."));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(enc.encode("\n\n> (Output truncated — the document is very long. Try splitting it.)"));
        }
      } catch (err) {
        controller.enqueue(enc.encode(`\n\n> AI error: ${errorMessage(err)}`));
      } finally {
        controller.close();
      }
    },
  });
}

/** One structured (JSON-schema constrained) call, returns parsed JSON. */
export async function generateJSON<T>(opts: {
  system: string;
  prompt: string;
  schema: Record<string, unknown>;
  maxTokens?: number;
}): Promise<T> {
  const stream = getClient().beta.messages.stream({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 32000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    thinking: { type: "adaptive" },
    output_config: { effort: "medium", format: { type: "json_schema", schema: opts.schema } },
    system: opts.system,
    messages: [{ role: "user", content: opts.prompt }],
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason !== "end_turn") throw new Error(`AI could not complete the request (${msg.stop_reason})`);
  const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  return JSON.parse(text) as T;
}

export function errorMessage(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return "Invalid ANTHROPIC_API_KEY.";
  if (err instanceof Anthropic.RateLimitError) return "Rate limited by the AI provider — try again in a minute.";
  if (err instanceof Anthropic.APIError) return `${err.status ?? ""} ${err.message}`.trim();
  return err instanceof Error ? err.message : String(err);
}
