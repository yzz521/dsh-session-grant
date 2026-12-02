/** 槽注册需要的那一层。 */
interface ClientContext {
    effect: (callback: () => void | (() => void), label?: string) => () => void;
    slots: {
        inject: (key: string, callback: () => void | (() => void)) => () => void;
        register: (options: {
            name: string;
            select?: (owner: {
                pendingInteraction?: {
                    kind?: string;
                    answer?: unknown;
                } | null;
            }) => unknown;
            priority?: number;
            id?: string;
            order?: number;
            registrant?: string;
        }, component: unknown) => () => void;
    };
}

/**
 * dsh-session-grant 客户端：用更低的 priority 盖住官方审批卡，并在输入区提供撤销。
 *
 * 「本会话允许」先 POST granted:true，成功后才对当前这一次回答 allowed-once。
 * 拒绝和允许一次不改授权集合。
 */

/** 插件显示名（诊断元数据，与 cordis.patch.yml 一致）。 */
declare const name = "dsh-session-grant";
/** 需要的客户端服务：slots（注册审批卡与撤销条）。 */
declare const inject: string[];
/**
 * 插件体：挂样式，再注册一条 priority -1 的审批卡，以及输入区撤销条。
 * 槽声明由 ui-conversation 提供，用 slots.inject 等到声明之后再注册。
 * @param ctx - 客户端根上下文。
 */
declare function apply(ctx: ClientContext): void;

export { apply, inject, name };
