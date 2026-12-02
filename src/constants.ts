/** 插件名，与 cordis.patch.yml 的 id/name、package.json name 一致。 */
export const PLUGIN_NAME = 'dsh-session-grant'

/** 变更与查询的 HTTP 前缀。客户端同源 fetch 这条路径。 */
export const GRANT_API_PATH = '/api/dsh-session-grant'

/** 撤销条读取的状态路径。 */
export const GRANT_STATUS_PATH = '/api/dsh-session-grant/status'
