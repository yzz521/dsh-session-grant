/**
 * 本会话授权集合。只活在进程内存：不写盘，进程退出即失效。
 * 子会话和 fork 出来的新会话不在集合里，不会继承。
 */
const grantedSessions = new Set<string>()

/** 记住这个会话：后续审批在瀑布最前面直接放行。 */
export function grant(sessionId: string): void {
  grantedSessions.add(sessionId)
}

/** 撤销这个会话的授权。只影响之后的审批请求。 */
export function revoke(sessionId: string): void {
  grantedSessions.delete(sessionId)
}

/** 该会话当前是否已授权。 */
export function has(sessionId: string): boolean {
  return grantedSessions.has(sessionId)
}

/** 会话结束时按 id 删掉授权。其它会话保留。 */
export function clear(sessionId: string): void {
  grantedSessions.delete(sessionId)
}
