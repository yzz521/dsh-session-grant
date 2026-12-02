import type { IncomingMessage } from 'node:http'

/** 宿主根上下文。对齐已安装运行时的 webServer.register 与 sessions.get。 */
export interface HostContext {
  webServer: {
    register: (route: ExactRoute) => () => void
  }
  sessions: {
    get: (id: string) => unknown
  }
  on: (name: string, listener: (...args: any[]) => unknown, options?: { prepend?: boolean }) => () => void
  effect: (callback: () => void | (() => void), label?: string) => () => void
}

/** webServer 的精确路径路由。 */
export interface ExactRoute {
  kind: 'exact'
  path: string
  handler: (req: IncomingMessage, res: import('node:http').ServerResponse) => void | Promise<void>
}

/** 审批请求上能取到会话 id 的那一层。 */
export interface ApprovalRequestLike {
  agent?: {
    session?: {
      id?: unknown
    }
  }
}

/** HTTP 路由处理函数的请求体。 */
export type JsonBody = Record<string, unknown>

/** 路由处理函数返回值 [HTTP 状态码, 响应体]。 */
export type RouteResult = [number, unknown]

/** 路由处理函数：收到请求体与请求对象，返回 [状态码, 响应体]。 */
export type RouteFunction = (body: JsonBody, req: IncomingMessage) => Promise<RouteResult>
