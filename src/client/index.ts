/**
 * dsh-session-grant 客户端：用更低的 priority 盖住官方审批卡，并在输入区提供撤销。
 *
 * 「本会话允许」先 POST granted:true，成功后才对当前这一次回答 allowed-once。
 * 拒绝和允许一次不改授权集合。
 */
import type { ClientContext } from './types.js'
import { PLUGIN_NAME } from '../constants.js'
import { ApprovalCard, selectApproval } from './approval-card.js'
import { GrantDock } from './grant-dock.js'
import { mountSessionGrantStyles } from './styles.js'

/** 插件显示名（诊断元数据，与 cordis.patch.yml 一致）。 */
export const name = PLUGIN_NAME

/** 需要的客户端服务：slots（注册审批卡与撤销条）。 */
export const inject = ['slots']

/**
 * 插件体：挂样式，再注册一条 priority -1 的审批卡，以及输入区撤销条。
 * 槽声明由 ui-conversation 提供，用 slots.inject 等到声明之后再注册。
 * @param ctx - 客户端根上下文。
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => mountSessionGrantStyles(), `${PLUGIN_NAME}: styles`)
  ctx.slots.inject('conversation.composer', () => ctx.slots.register({
    name: 'conversation.composer',
    select: selectApproval,
    priority: -1,
    registrant: PLUGIN_NAME,
  }, ApprovalCard))
  ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
    name: 'conversation.composer.dock',
    id: 'dsh-session-grant',
    order: 20,
    registrant: PLUGIN_NAME,
  }, GrantDock))
}
