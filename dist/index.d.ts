import * as node_http from 'node:http';
import { IncomingMessage } from 'node:http';

/** 宿主根上下文。对齐已安装运行时的 webServer.register 与 sessions.get。 */
interface HostContext {
    webServer: {
        register: (route: ExactRoute) => () => void;
    };
    sessions: {
        get: (id: string) => unknown;
    };
    on: (name: string, listener: (...args: any[]) => unknown, options?: {
        prepend?: boolean;
    }) => () => void;
    effect: (callback: () => void | (() => void), label?: string) => () => void;
}
/** webServer 的精确路径路由。 */
interface ExactRoute {
    kind: 'exact';
    path: string;
    handler: (req: IncomingMessage, res: node_http.ServerResponse) => void | Promise<void>;
}

/**
 * dsh-session-grant 宿主：当前会话一旦授权，后续审批在瀑布最前面直接放行。
 *
 * 授权只在内存。session/disposed 或进程退出就清掉。不在瀑布之外拦截，
 * 因此 approval 策略为 never 时仍由官方服务直接拒绝。
 * 客户端经 /api/dsh-session-grant 授予或撤销，经 /status 查询。
 */

/** 插件名（诊断元数据，与 cordis.patch.yml 的 id/name 一致）。 */
declare const name = "dsh-session-grant";
/** 宿主侧需要的服务：webServer 注册路由，sessions 校验会话是否还在。 */
declare const inject: string[];
/** 构建 HTTP 路由：POST 授予/撤销，GET status 给撤销条读。 */
declare function buildRoutes(ctx: HostContext): ExactRoute[];
/**
 * 插件入口：审批瀑布前置放行、会话结束清授权、注册本机 HTTP。
 * @param ctx - 宿主根上下文（须已注入 webServer 与 sessions）。
 */
declare function apply(ctx: HostContext): void;

export { apply, buildRoutes, inject, name };
