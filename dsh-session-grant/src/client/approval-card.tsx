import type { ReactElement } from 'react'
import type { ApprovalOutcome, ApprovalWait } from './types.js'
import { useRef, useState } from 'react'
import { respondApproval, setSessionGranted } from './api.js'

/** 盖过官方审批卡：认 pendingInteraction.kind === 'approval'，并带 answer()。 */
export function selectApproval(owner: { pendingInteraction?: { kind?: string, answer?: unknown } | null }): ApprovalWait | null {
  const match = owner.pendingInteraction
  if (match == null || match.kind !== 'approval' || typeof match.answer !== 'function')
    return null
  return match as ApprovalWait
}

function headlineOf(wait: ApprovalWait): string {
  if (typeof wait.reason === 'string' && wait.reason.length > 0)
    return wait.reason
  const toolName = typeof wait.toolName === 'string' && wait.toolName.length > 0
    ? wait.toolName
    : '未知'
  return `工具 ${toolName} 请求越权执行`
}

function ApprovalFlow({ wait }: { wait: ApprovalWait }): ReactElement {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef(false)
  const toolName = typeof wait.toolName === 'string' ? wait.toolName : ''
  const showTool = toolName.length > 0 && headlineOf(wait) !== `工具 ${toolName} 请求越权执行`

  async function submit(outcome: ApprovalOutcome, grantSession: boolean): Promise<void> {
    if (pending.current)
      return
    pending.current = true
    setBusy(true)
    setError('')
    try {
      if (grantSession) {
        const status = await setSessionGranted(wait.sessionId, true)
        if (!status.granted)
          throw new Error('本会话授权没有生效')
      }
      await respondApproval(wait, outcome)
    }
    catch (cause) {
      pending.current = false
      setError(cause instanceof Error ? cause.message : String(cause))
      setBusy(false)
    }
  }

  return (
    <div className="dsg-root" data-approval-key={wait.key} data-session-grant="card">
      <div className="dsg-card">
        <div className="dsg-strip">
          <span className="dsg-dot" />
          等待审批
        </div>
        <div className="dsg-body">
          <div className="dsg-headline">{headlineOf(wait)}</div>
          {showTool && <div className="dsg-tool">{toolName}</div>}
        </div>
        <div className="dsg-actions">
          <button
            type="button"
            className="dsg-btn dsg-reject"
            disabled={busy}
            onClick={() => void submit('rejected', false)}
          >
            拒绝
          </button>
          <button
            type="button"
            className="dsg-btn dsg-allow"
            disabled={busy}
            onClick={() => void submit('allowed-once', false)}
          >
            允许一次
          </button>
          <button
            type="button"
            className="dsg-btn dsg-session"
            disabled={busy}
            onClick={() => void submit('allowed-once', true)}
          >
            本会话允许
          </button>
        </div>
        {error !== '' && <div className="dsg-error" role="alert">{error}</div>}
      </div>
    </div>
  )
}

/** 按等待项的 key 重挂，避免上一张卡的已点状态漏到下一次审批。 */
export function ApprovalCard({ matched }: { matched: ApprovalWait }): ReactElement {
  const flowKey = matched.key ?? matched.sessionId
  return <ApprovalFlow key={flowKey} wait={matched} />
}
