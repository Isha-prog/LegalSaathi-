// Small helpers shared by the API routes.

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

export function allow(req, res, methods) {
  if (methods.includes(req.method)) return true;
  res.setHeader("Allow", methods.join(", "));
  send(res, 405, { error: "METHOD_NOT_ALLOWED" });
  return false;
}

export function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return {};
}

export function clip(value, max) {
  return String(value ?? "").slice(0, max);
}

// Maps configuration errors to a clear 503 the frontend understands
// (it switches to demo mode instead of showing a broken screen).
export function sendError(res, err) {
  if (err?.code === "DB_NOT_CONFIGURED" || err?.code === "AUTH_NOT_CONFIGURED") {
    return send(res, 503, { error: err.code, message: err.message });
  }
  console.error(err);
  return send(res, 500, { error: "SERVER_ERROR", message: "Something went wrong on the server." });
}
