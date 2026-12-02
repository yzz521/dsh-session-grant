// src/constants.ts
var PLUGIN_NAME = "dsh-session-grant";
var GRANT_API_PATH = "/api/dsh-session-grant";
var GRANT_STATUS_PATH = "/api/dsh-session-grant/status";

// src/grants.ts
var grantedSessions = /* @__PURE__ */ new Set();
function grant(sessionId) {
  grantedSessions.add(sessionId);
}
function revoke(sessionId) {
  grantedSessions.delete(sessionId);
}
function has(sessionId) {
  return grantedSessions.has(sessionId);
}
function clear(sessionId) {
  grantedSessions.delete(sessionId);
}

// src/http.ts
import { Buffer } from "buffer";
var JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
var MAX_BODY_BYTES = 1024 * 1024;
function isLoopback(req) {
  const address = req.socket?.remoteAddress ?? "";
  return address === "127.0.0.1" || address === "::1" || address === "::ffff:127.0.0.1";
}
var HttpError = class extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
  statusCode;
};
function readJson(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let bytes = 0;
    let exceeded = false;
    req.on("data", (chunk) => {
      if (exceeded)
        return;
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      bytes += buffer.byteLength;
      if (bytes > limit) {
        exceeded = true;
        reject(new HttpError("\u8BF7\u6C42\u4F53\u8FC7\u5927", 413));
        return;
      }
      chunks.push(buffer);
    });
    req.on("end", () => {
      if (exceeded)
        return;
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
          throw new HttpError("\u8BF7\u6C42\u4F53\u5FC5\u987B\u662F JSON \u5BF9\u8C61", 400);
        resolve(parsed);
      } catch (error) {
        reject(error instanceof HttpError ? error : new HttpError("\u8BF7\u6C42\u4F53\u4E0D\u662F\u6709\u6548\u7684 JSON", 400));
      }
    });
    req.on("error", reject);
  });
}
function sendJson(res, code, payload, headers = {}) {
  res.writeHead(code, { ...JSON_HEADERS, ...headers });
  res.end(code === 204 ? void 0 : JSON.stringify(payload));
}
function routeHandler(fn, { mutate = false } = {}) {
  const allowedMethod = mutate ? "POST" : "GET";
  return async (req, res) => {
    if (req.method === "OPTIONS") {
      sendJson(res, 204, {}, { allow: `${allowedMethod}, OPTIONS` });
      return;
    }
    if (req.method !== allowedMethod) {
      sendJson(res, 405, { error: `\u4EC5\u652F\u6301 ${allowedMethod} \u8BF7\u6C42` }, { allow: `${allowedMethod}, OPTIONS` });
      return;
    }
    if (mutate && !isLoopback(req)) {
      sendJson(res, 403, { error: "\u53D8\u66F4\u64CD\u4F5C\u4EC5\u9650\u672C\u673A\uFF08127.0.0.1\uFF09\u8C03\u7528" });
      return;
    }
    try {
      const [code, payload] = await fn(mutate ? await readJson(req) : {}, req);
      sendJson(res, code, payload);
    } catch (error) {
      const code = error instanceof HttpError ? error.statusCode : 500;
      sendJson(res, code, { error: error instanceof Error ? error.message : String(error) });
    }
  };
}

// src/index.ts
var name = PLUGIN_NAME;
var inject = ["webServer", "sessions"];
function sessionIdOf(req) {
  const id = req.agent?.session?.id;
  return typeof id === "string" && id.length > 0 ? id : void 0;
}
function liveSession(ctx, sessionId) {
  return ctx.sessions.get(sessionId) != null;
}
function buildRoutes(ctx) {
  return [
    {
      kind: "exact",
      path: GRANT_API_PATH,
      handler: routeHandler(async (body) => {
        const sessionId = body.sessionId;
        if (typeof sessionId !== "string" || sessionId.length === 0)
          return [400, { error: "sessionId \u5FC5\u987B\u662F\u975E\u7A7A\u5B57\u7B26\u4E32" }];
        if (typeof body.granted !== "boolean")
          return [400, { error: "granted \u5FC5\u987B\u662F\u5E03\u5C14\u503C" }];
        if (!liveSession(ctx, sessionId))
          return [404, { error: "\u4F1A\u8BDD\u4E0D\u5B58\u5728" }];
        if (body.granted)
          grant(sessionId);
        else
          revoke(sessionId);
        return [200, { granted: has(sessionId) }];
      }, { mutate: true })
    },
    {
      kind: "exact",
      path: GRANT_STATUS_PATH,
      handler: routeHandler(async (_body, req) => {
        const sessionId = new URL(req.url ?? "/", "http://127.0.0.1").searchParams.get("sessionId");
        if (sessionId === null || sessionId.length === 0)
          return [400, { error: "sessionId \u5FC5\u987B\u662F\u975E\u7A7A\u5B57\u7B26\u4E32" }];
        if (!liveSession(ctx, sessionId))
          return [404, { error: "\u4F1A\u8BDD\u4E0D\u5B58\u5728" }];
        return [200, { granted: has(sessionId) }];
      })
    }
  ];
}
function apply(ctx) {
  ctx.on("approval/request", (req, next) => {
    const sessionId = sessionIdOf(req);
    if (sessionId !== void 0 && has(sessionId))
      return "allowed-once";
    return next();
  }, { prepend: true });
  ctx.on("session/disposed", (session) => {
    if (typeof session?.id === "string")
      clear(session.id);
  });
  ctx.effect(() => {
    const disposers = buildRoutes(ctx).map((route) => ctx.webServer.register(route));
    return () => {
      for (const dispose of disposers)
        dispose();
    };
  }, `${PLUGIN_NAME}: routes`);
}
export {
  apply,
  buildRoutes,
  inject,
  name
};
//# sourceMappingURL=index.js.map