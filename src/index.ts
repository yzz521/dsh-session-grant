/**
 * dsh-session-grant 宿主：当前会话一旦授权，后续审批在瀑布最前面直接放行。
 *
 * 授权只在内存。session/disposed 或进程退出就清掉。不在瀑布之外拦截，
 * 因此 approval 策略为 never 时仍由官方服务直接拒绝。
 * 客户端经 /api/dsh-session-grant 授予或撤销，经 /status 查询。
 */
import type { ApprovalRequestLike, HostContext } from './types.js'
import type { ExactRoute } from './types.js'
import { GRANT_API_PATH, GRANT_STATUS_PATH, PLUGIN_NAME } from './constants.js'
import { clear, grant, has, revoke } from './grants.js'
import { routeHandler } from './http.js'

/** 插件名（诊断元数据，与 cordis.patch.yml 的 id/name 一致）。 */
export const name = PLUGIN_NAME

/** 宿主侧需要的服务：webServer 注册路由，sessions 校验会话是否还在。 */
export const inject = ['webServer', 'sessions']

function sessionIdOf(req: ApprovalRequestLike): string | undefined {
  const id = req.agent?.session?.id
  return typeof id === 'string' && id.length > 0 ? id : undefined
}

function liveSession(ctx: HostContext, sessionId: string): boolean {
  return ctx.sessions.get(sessionId) != null
}

/** 构建 HTTP 路由：POST 授予/撤销，GET status 给撤销条读。 */
export function buildRoutes(ctx: HostContext): ExactRoute[] {
  return [
    {
      kind: 'exact',
      path: GRANT_API_PATH,
      handler: routeHandler(async (body) => {
        const sessionId = body.sessionId
        if (typeof sessionId !== 'string' || sessionId.length === 0)
          return [400, { error: 'sessionId 必须是非空字符串' }]
        if (typeof body.granted !== 'boolean')
          return [400, { error: 'granted 必须是布尔值' }]
        if (!liveSession(ctx, sessionId))
          return [404, { error: '会话不存在' }]
        if (body.granted)
          grant(sessionId)
        else
          revoke(sessionId)
        return [200, { granted: has(sessionId) }]
      }, { mutate: true }),
    },
    {
      kind: 'exact',
      path: GRANT_STATUS_PATH,
      handler: routeHandler(async (_body, req) => {
        const sessionId = new URL(req.url ?? '/', 'http://127.0.0.1').searchParams.get('sessionId')
        if (sessionId === null || sessionId.length === 0)
          return [400, { error: 'sessionId 必须是非空字符串' }]
        if (!liveSession(ctx, sessionId))
          return [404, { error: '会话不存在' }]
        return [200, { granted: has(sessionId) }]
      }),
    },
  ]
}

/**
 * 插件入口：审批瀑布前置放行、会话结束清授权、注册本机 HTTP。
 * @param ctx - 宿主根上下文（须已注入 webServer 与 sessions）。
 */
export function apply(ctx: HostContext): void {
  ctx.on('approval/request', (req: ApprovalRequestLike, next: () => unknown) => {
    const sessionId = sessionIdOf(req)
    if (sessionId !== undefined && has(sessionId))
      return 'allowed-once'
    return next()
  }, { prepend: true })

  ctx.on('session/disposed', (session: { id?: unknown }) => {
    if (typeof session?.id === 'string')
      clear(session.id)
  })

  ctx.effect(() => {
    const disposers = buildRoutes(ctx).map(route => ctx.webServer.register(route))
    return () => {
      for (const dispose of disposers)
        dispose()
    }
  }, `${PLUGIN_NAME}: routes`)
}
