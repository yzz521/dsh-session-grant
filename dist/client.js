window.__ModuleLoader__.load({id:"dsh-session-grant",factory:(require)=>{var module={exports:{}};var exports=module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var client_exports = {};
__export(client_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);

// src/constants.ts
var PLUGIN_NAME = "dsh-session-grant";
var GRANT_API_PATH = "/api/dsh-session-grant";
var GRANT_STATUS_PATH = "/api/dsh-session-grant/status";

// src/client/approval-card.tsx
var import_react = require("react");

// src/client/api.ts
var GrantRequestError = class extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
  status;
};
var listeners = /* @__PURE__ */ new Set();
function subscribeGrantStatus(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function notifyGrantStatus() {
  for (const listener of listeners)
    listener();
}
function errorMessage(status, body) {
  try {
    const parsed = JSON.parse(body);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const error = parsed.error;
      if (typeof error === "string" && error.length > 0)
        return error;
    }
  } catch {
  }
  return body.length > 0 ? `\u8BF7\u6C42\u5931\u8D25 (${status}): ${body}` : `\u8BF7\u6C42\u5931\u8D25 (${status})`;
}
async function request(path, init) {
  const res = await fetch(path, {
    headers: { "content-type": "application/json" },
    ...init
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new GrantRequestError(errorMessage(res.status, body), res.status);
  }
  return res.json();
}
function fetchGrantStatus(sessionId) {
  const query = new URLSearchParams({ sessionId });
  return request(`${GRANT_STATUS_PATH}?${query}`);
}
async function setSessionGranted(sessionId, granted) {
  const status = await request(GRANT_API_PATH, {
    method: "POST",
    body: JSON.stringify({ sessionId, granted })
  });
  notifyGrantStatus();
  return status;
}
async function respondApproval(wait, outcome) {
  await wait.answer(outcome);
}

// src/client/approval-card.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function selectApproval(owner) {
  const match = owner.pendingInteraction;
  if (match == null || match.kind !== "approval" || typeof match.answer !== "function")
    return null;
  return match;
}
function headlineOf(wait) {
  if (typeof wait.reason === "string" && wait.reason.length > 0)
    return wait.reason;
  const toolName = typeof wait.toolName === "string" && wait.toolName.length > 0 ? wait.toolName : "\u672A\u77E5";
  return `\u5DE5\u5177 ${toolName} \u8BF7\u6C42\u8D8A\u6743\u6267\u884C`;
}
function ApprovalFlow({ wait }) {
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)("");
  const pending = (0, import_react.useRef)(false);
  const toolName = typeof wait.toolName === "string" ? wait.toolName : "";
  const showTool = toolName.length > 0 && headlineOf(wait) !== `\u5DE5\u5177 ${toolName} \u8BF7\u6C42\u8D8A\u6743\u6267\u884C`;
  async function submit(outcome, grantSession) {
    if (pending.current)
      return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      if (grantSession) {
        const status = await setSessionGranted(wait.sessionId, true);
        if (!status.granted)
          throw new Error("\u672C\u4F1A\u8BDD\u6388\u6743\u6CA1\u6709\u751F\u6548");
      }
      await respondApproval(wait, outcome);
    } catch (cause) {
      pending.current = false;
      setError(cause instanceof Error ? cause.message : String(cause));
      setBusy(false);
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsg-root", "data-approval-key": wait.key, "data-session-grant": "card", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsg-card", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsg-strip", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsg-dot" }),
      "\u7B49\u5F85\u5BA1\u6279"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsg-body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsg-headline", children: headlineOf(wait) }),
      showTool && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsg-tool", children: toolName })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsg-actions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          className: "dsg-btn dsg-reject",
          disabled: busy,
          onClick: () => void submit("rejected", false),
          children: "\u62D2\u7EDD"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          className: "dsg-btn dsg-allow",
          disabled: busy,
          onClick: () => void submit("allowed-once", false),
          children: "\u5141\u8BB8\u4E00\u6B21"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          className: "dsg-btn dsg-session",
          disabled: busy,
          onClick: () => void submit("allowed-once", true),
          children: "\u672C\u4F1A\u8BDD\u5141\u8BB8"
        }
      )
    ] }),
    error !== "" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsg-error", role: "alert", children: error })
  ] }) });
}
function ApprovalCard({ matched }) {
  const flowKey = matched.key ?? matched.sessionId;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ApprovalFlow, { wait: matched }, flowKey);
}

// src/client/grant-dock.tsx
var import_react2 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
function GrantDock({ sessionId }) {
  const [granted, setGranted] = (0, import_react2.useState)(false);
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [error, setError] = (0, import_react2.useState)("");
  (0, import_react2.useEffect)(() => {
    if (sessionId === void 0 || sessionId.length === 0)
      return;
    let generation = 0;
    const load = () => {
      const current = ++generation;
      fetchGrantStatus(sessionId).then((status) => {
        if (current !== generation)
          return;
        setGranted(status.granted);
        setError("");
      }).catch((cause) => {
        if (current !== generation)
          return;
        if (cause instanceof GrantRequestError && cause.status === 404) {
          setGranted(false);
          setError("");
          return;
        }
        setGranted(false);
        setError(cause instanceof Error ? cause.message : String(cause));
      });
    };
    load();
    const unsubscribe = subscribeGrantStatus(load);
    return () => {
      generation += 1;
      unsubscribe();
    };
  }, [sessionId]);
  async function revoke() {
    if (sessionId === void 0 || sessionId.length === 0 || busy)
      return;
    setBusy(true);
    setError("");
    try {
      await setSessionGranted(sessionId, false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  }
  if (sessionId === void 0 || sessionId.length === 0)
    return null;
  if (!granted && error === "")
    return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "dsg-dock", "data-session-grant": "dock", children: [
    granted && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: "\u672C\u4F1A\u8BDD\u5DF2\u6388\u6743" }),
    granted && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        className: "dsg-btn dsg-reject",
        disabled: busy,
        onClick: () => void revoke(),
        children: "\u64A4\u9500"
      }
    ),
    error !== "" && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dsg-error", role: "alert", children: error })
  ] });
}

// src/client/styles.ts
var STYLE_ID = "dsh-session-grant";
var CSS = `
.dsg-root{padding:8px calc(var(--dsh-composer-side-clearance, 0px) + 16px) 12px;display:flex;flex-direction:column;align-items:center}
.dsg-card{box-sizing:border-box;width:100%;max-width:var(--dsh-chat-content-width, 100%);border:1px solid var(--dsw-alias-state-warn-secondary);background:var(--dsw-specific-input-major);box-shadow:var(--dsw-shadow-lv2);border-radius:20px;overflow:hidden}
.dsg-strip{background:var(--dsw-alias-state-warn-tertiary);color:var(--dsw-alias-state-warn-primary);display:flex;align-items:center;gap:8px;padding:10px 16px;font-size:13px;line-height:18px}
.dsg-dot{width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-state-warn-primary);flex:none}
.dsg-body{box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:12px 16px 0}
.dsg-headline{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:500;line-height:24px}
.dsg-tool{color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px}
.dsg-actions{display:flex;justify-content:flex-end;gap:8px;padding:14px 16px}
.dsg-btn{font:inherit;height:28px;padding:0 10px;border-radius:14px;font-size:12px;line-height:18px;cursor:pointer}
.dsg-btn:disabled{opacity:.4;cursor:not-allowed}
.dsg-btn:focus-visible{outline:2px solid var(--dsw-alias-state-warn-primary);outline-offset:2px}
.dsg-reject{background:transparent;color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2)}
.dsg-reject:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);border-color:transparent}
.dsg-allow{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);border:none}
.dsg-allow:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
.dsg-session{background:var(--dsw-alias-state-warn-tertiary);color:var(--dsw-alias-state-warn-primary);border:1px solid var(--dsw-alias-state-warn-secondary)}
.dsg-session:hover:not(:disabled){background:var(--dsw-alias-state-warn-secondary)}
.dsg-error{color:var(--dsw-alias-state-danger-primary, #e5484d);font-size:12px;line-height:18px;padding:0 16px 12px;text-align:right}
.dsg-dock{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:0 12px 8px;color:var(--dsw-alias-state-warn-primary);font-size:12px;line-height:18px}
.dsg-dock .dsg-error{padding:0}
`.trim();
function mountSessionGrantStyles() {
  if (typeof document === "undefined")
    return () => {
    };
  const selector = `style[data-plugin-css="${STYLE_ID}"]`;
  if (document.querySelector(selector) !== null)
    return () => {
    };
  const tag = document.createElement("style");
  tag.dataset.plugin = STYLE_ID;
  tag.dataset.pluginCss = STYLE_ID;
  tag.textContent = CSS;
  document.head.appendChild(tag);
  return () => {
    tag.remove();
  };
}

// src/client/index.ts
var name = PLUGIN_NAME;
var inject = ["slots"];
function apply(ctx) {
  ctx.effect(() => mountSessionGrantStyles(), `${PLUGIN_NAME}: styles`);
  ctx.slots.inject("conversation.composer", () => ctx.slots.register({
    name: "conversation.composer",
    select: selectApproval,
    priority: -1,
    registrant: PLUGIN_NAME
  }, ApprovalCard));
  ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
    name: "conversation.composer.dock",
    id: "dsh-session-grant",
    order: 20,
    registrant: PLUGIN_NAME
  }, GrantDock));
}
return module.exports;}});
//# sourceMappingURL=client.js.map