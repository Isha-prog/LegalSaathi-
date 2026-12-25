import { requireUser } from "../../lib/auth.js";
import { allow, send, sendError } from "../../lib/http.js";

export default async function handler(req, res) {
  if (!allow(req, res, ["GET"])) return;
  try {
    const p = requireUser(req);
    if (!p) return send(res, 401, { error: "UNAUTHORIZED" });
    return send(res, 200, { user: { id: p.sub, email: p.email, name: p.name } });
  } catch (err) {
    return sendError(res, err);
  }
}
