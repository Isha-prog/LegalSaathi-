// Runs the API handlers locally with fake req/res objects (no server, no database).
import chat from "../api/chat.js";
import health from "../api/health.js";
import login from "../api/auth/login.js";
import { hashPassword, verifyPassword, signToken, verifyToken } from "../lib/auth.js";

function call(handler, { method = "POST", body = {}, headers = {}, query = {} } = {}) {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200, headers: {},
      status(c) { this.statusCode = c; return this; },
      setHeader(k, v) { this.headers[k] = v; },
      end(s) { resolve({ status: this.statusCode, body: JSON.parse(s) }); },
    };
    Promise.resolve(handler({ method, body, headers, query }, res));
  });
}

let failed = 0;
const check = (name, ok, extra = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); if (!ok) failed++; };

delete process.env.ANTHROPIC_API_KEY;
delete process.env.MONGODB_URI;

let r = await call(chat, { body: { question: "police FIR nahi likh rahi", lang: "hi" } });
check("chat: passages mode without API key", r.status === 200 && r.body.mode === "passages" && r.body.sources[0].id === "bnss-173", r.body.sources?.map((s) => s.id).join(","));

r = await call(chat, { body: { question: "divorce kaise le", lang: "en" } });
check("chat: unknown topic goes to NALSA 15100", r.body.mode === "no_match" && r.body.answer.includes("15100"));

r = await call(chat, { body: { question: "iski saza kya hai", lang: "hi", history: [{ role: "user", content: "mujhe jaan se maarne ki dhamki di" }] } });
check("chat: short follow-up uses previous question", r.body.sources?.[0]?.id === "bns-351", r.body.sources?.map((s) => s.id).join(","));

r = await call(chat, { body: { question: "x" } });
check("chat: rejects empty question", r.status === 400);

r = await call(chat, { method: "GET" });
check("chat: GET not allowed", r.status === 405);

// AI mode with a mocked Anthropic API.
process.env.ANTHROPIC_API_KEY = "test-key";
const realFetch = globalThis.fetch;
let sentBody;
globalThis.fetch = async (url, opts) => {
  sentBody = JSON.parse(opts.body);
  return { ok: true, text: async () => JSON.stringify({ content: [{ type: "text", text: "**Aap** SP ko likh sakte hain [1]." }] }) };
};
r = await call(chat, { body: { question: "police FIR nahi likh rahi", lang: "hi" } });
check("chat: AI mode explains passages", r.body.mode === "ai" && r.body.answer === "Aap SP ko likh sakte hain [1]." && !r.body.spoken.includes("[1]"));
check("chat: prompt contains only retrieved passages", sentBody.messages.at(-1).content.includes("[1] भारतीय नागरिक सुरक्षा संहिता") && sentBody.system.includes("ONLY"));

globalThis.fetch = async () => ({ ok: false, status: 529, text: async () => "overloaded" });
r = await call(chat, { body: { question: "salary nahi mili", lang: "en" } });
check("chat: AI failure falls back to passages", r.body.mode === "passages" && r.body.aiError === true);
globalThis.fetch = realFetch;
delete process.env.ANTHROPIC_API_KEY;

r = await call(login, { body: { email: "a@b.co", password: "secret1" } });
check("auth: 503 DB_NOT_CONFIGURED without MONGODB_URI", r.status === 503 && r.body.error === "DB_NOT_CONFIGURED");

r = await call(health, { method: "GET" });
check("health: reports config", r.body.ok && r.body.database === "not_configured" && r.body.knowledgeBase.passages > 50);

process.env.AUTH_SECRET = "test-secret-at-least-16-chars";
const h = hashPassword("hunter22");
check("auth: scrypt hash verifies", verifyPassword("hunter22", h) && !verifyPassword("wrong", h));
const t = signToken({ sub: "u1", email: "a@b.co", name: "A" });
check("auth: token round-trip", verifyToken(t)?.sub === "u1" && verifyToken(t.slice(0, -2) + "xx") === null);

console.log(failed ? `\n${failed} check(s) failed` : "\nAll API checks passed");
process.exit(failed ? 1 : 0);
