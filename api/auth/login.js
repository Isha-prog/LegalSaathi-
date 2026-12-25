import { getDb } from "../../lib/db.js";
import { verifyPassword, signToken, publicUser } from "../../lib/auth.js";
import { allow, readJson, send, sendError, clip } from "../../lib/http.js";

export default async function handler(req, res) {
  if (!allow(req, res, ["POST"])) return;
  const body = readJson(req);
  const email = clip(body.email, 120).trim().toLowerCase();
  const password = String(body.password || "");
  if (!email || !password) return send(res, 400, { error: "CREDENTIALS_REQUIRED" });

  try {
    const db = await getDb();
    const doc = await db.collection("users").findOne({ email });
    if (!doc || !verifyPassword(password, doc.passwordHash)) {
      return send(res, 401, { error: "INVALID_CREDENTIALS" });
    }
    const user = publicUser(doc);
    const token = signToken({ sub: user.id, email: user.email, name: user.name });
    return send(res, 200, { token, user });
  } catch (err) {
    return sendError(res, err);
  }
}
