/** 审批卡与撤销条的样式。用现有 CSS 变量，不依赖官方 CSS module 类名。 */
const STYLE_ID = 'dsh-session-grant'

const CSS = `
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
`.trim()

/** 挂载样式，返回只卸掉这一份的 disposer。 */
export function mountSessionGrantStyles(): () => void {
  if (typeof document === 'undefined')
    return () => {}
  const selector = `style[data-plugin-css="${STYLE_ID}"]`
  if (document.querySelector(selector) !== null)
    return () => {}
  const tag = document.createElement('style')
  tag.dataset.plugin = STYLE_ID
  tag.dataset.pluginCss = STYLE_ID
  tag.textContent = CSS
  document.head.appendChild(tag)
  return () => {
    tag.remove()
  }
}
