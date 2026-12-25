// Shared clients for the AI services. Each one is optional: callers check
// the *Configured() helper and fall back to the non-AI path when it's false.

export const CLAUDE_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";
export const VOYAGE_MODEL = process.env.VOYAGE_MODEL || "voyage-3.5";
export const EMBED_DIM = Number(process.env.VOYAGE_DIM || 1024);

export const claudeConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY);
export const voyageConfigured = () => Boolean(process.env.VOYAGE_API_KEY);

async function fetchJson(url, { timeout = 22000, ...opts }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const r = await fetch(url, { ...opts, signal: controller.signal });
    const text = await r.text();
    if (!r.ok) throw new Error(`${new URL(url).hostname} ${r.status}: ${text.slice(0, 200)}`);
    return text ? JSON.parse(text) : {};
  } finally {
    clearTimeout(timer);
  }
}

// ── Claude ─────────────────────────────────────────────────────────
export async function claude({ system, messages, maxTokens = 800, timeout = 22000 }) {
  const data = await fetchJson("https://api.anthropic.com/v1/messages", {
    method: "POST",
    timeout,
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    // No temperature: the model rejects it. Extra tokens leave room for thinking.
    body: JSON.stringify({ model: CLAUDE_MODEL, max_tokens: maxTokens + 2000, output_config: { effort: "low" }, system, messages }),
  });
  const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
  if (!text) throw new Error("Empty response from model");
  return text;
}

// Asks Claude for JSON and parses it, tolerating code fences or stray prose.
export async function claudeJson(opts) {
  const text = await claude(opts);
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("Model did not return JSON");
  return JSON.parse(cleaned.slice(start, end + 1));
}

// ── Voyage embeddings (multilingual, for semantic search) ──────────
export async function embed(texts, inputType = "query") {
  const data = await fetchJson("https://api.voyageai.com/v1/embeddings", {
    method: "POST",
    timeout: 15000,
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.VOYAGE_API_KEY}` },
    body: JSON.stringify({ input: texts, model: VOYAGE_MODEL, input_type: inputType, output_dimension: EMBED_DIM }),
  });
  return (data.data || []).sort((a, b) => a.index - b.index).map((d) => d.embedding);
}
