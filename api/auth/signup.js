import { getDb } from "../../lib/db.js";
import { hashPassword, signToken, publicUser } from "../../lib/auth.js";
import { allow, readJson, send, sendError, clip } from "../../lib/http.js";

export default async function handler(req, res) {
  if (!allow(req, res, ["POST"])) return;
  const body = readJson(req);
  const name = clip(body.name, 80).trim();
  const email = clip(body.email, 120).trim().toLowerCase();
  const password = String(body.password || "");

  if (!name) return send(res, 400, { error: "NAME_REQUIRED" });
  if (!/^\S+@\S+\.\S+$/.test(email)) return send(res, 400, { error: "EMAIL_INVALID" });
  if (password.length < 6 || password.length > 200) return send(res, 400, { error: "PASSWORD_SHORT" });

  try {
    const db = await getDb();
    const doc = { name, email, passwordHash: hashPassword(password), createdAt: new Date() };
    try {
      const { insertedId } = await db.collection("users").insertOne(doc);
      doc._id = insertedId;
    } catch (e) {
      if (e?.code === 11000) return send(res, 409, { error: "EMAIL_TAKEN" });
      throw e;
    }
    const user = publicUser(doc);
    const token = signToken({ sub: user.id, email: user.email, name: user.name });
    return send(res, 201, { token, user });
  } catch (err) {
    return sendError(res, err);
  }
}
