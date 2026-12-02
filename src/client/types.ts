/** 客户端只回答这两种结果，与官方审批卡相同。 */
export type ApprovalOutcome = 'allowed-once' | 'rejected'

/**
 * DSH 0.2.3 的 PendingApproval：kind、sessionId、toolName、reason、answer()。
 * 不引用官方类，避免跨包 instanceof 对不上。
 */
export interface ApprovalWait {
  kind: string
  key?: string
  sessionId: string
  toolName?: string
  reason?: string
  answer: (outcome: ApprovalOutcome) => Promise<void>
}

/** 槽注册需要的那一层。 */
export interface ClientContext {
  effect: (callback: () => void | (() => void), label?: string) => () => void
  slots: {
    inject: (key: string, callback: () => void | (() => void)) => () => void
    register: (options: {
      name: string
      select?: (owner: { pendingInteraction?: { kind?: string, answer?: unknown } | null }) => unknown
      priority?: number
      id?: string
      order?: number
      registrant?: string
    }, component: unknown) => () => void
  }
}
