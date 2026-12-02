import type { ApprovalOutcome, ApprovalWait } from './types.js'
import { GRANT_API_PATH, GRANT_STATUS_PATH } from '../constants.js'

/** GET /status 的响应。 */
export interface GrantStatus {
  granted: boolean
}

/** 带 HTTP 状态的失败，撤销条用 404 当成「未授权」而不是报错。 */
export class GrantRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

const listeners = new Set<() => void>()

/** 授权或撤销成功后通知撤销条重新 GET。 */
export function subscribeGrantStatus(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function notifyGrantStatus(): void {
  for (const listener of listeners)
    listener()
}

function errorMessage(status: number, body: string): string {
  try {
    const parsed: unknown = JSON.parse(body)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const error = (parsed as { error?: unknown }).error
      if (typeof error === 'string' && error.length > 0)
        return error
    }
  }
  catch {
    // 响应不是 JSON 时用下面的兜底文案。
  }
  return body.length > 0 ? `请求失败 (${status}): ${body}` : `请求失败 (${status})`
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'content-type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new GrantRequestError(errorMessage(res.status, body), res.status)
  }
  return res.json() as Promise<T>
}

/** 读取某个会话是否已授权。 */
export function fetchGrantStatus(sessionId: string): Promise<GrantStatus> {
  const query = new URLSearchParams({ sessionId })
  return request<GrantStatus>(`${GRANT_STATUS_PATH}?${query}`)
}

/**
 * 授予或撤销。成功后才通知界面刷新；失败抛错，调用方不得据此提交审批。
 */
export async function setSessionGranted(sessionId: string, granted: boolean): Promise<GrantStatus> {
  const status = await request<GrantStatus>(GRANT_API_PATH, {
    method: 'POST',
    body: JSON.stringify({ sessionId, granted }),
  })
  notifyGrantStatus()
  return status
}

/** 回答当前这一次审批。不改授权集合。 */
export async function respondApproval(wait: ApprovalWait, outcome: ApprovalOutcome): Promise<void> {
  await wait.answer(outcome)
}
