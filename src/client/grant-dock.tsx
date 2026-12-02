import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'
import { fetchGrantStatus, GrantRequestError, setSessionGranted, subscribeGrantStatus } from './api.js'

/**
 * 输入区撤销条。只在当前会话已授权时显示。状态从 GET status 读，
 * 授权或撤销成功后由 api 通知再拉一次。
 */
export function GrantDock({ sessionId }: { sessionId?: string }): ReactElement | null {
  const [granted, setGranted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (sessionId === undefined || sessionId.length === 0)
      return
    let generation = 0
    const load = () => {
      const current = ++generation
      fetchGrantStatus(sessionId)
        .then((status) => {
          if (current !== generation)
            return
          setGranted(status.granted)
          setError('')
        })
        .catch((cause: unknown) => {
          if (current !== generation)
            return
          if (cause instanceof GrantRequestError && cause.status === 404) {
            setGranted(false)
            setError('')
            return
          }
          setGranted(false)
          setError(cause instanceof Error ? cause.message : String(cause))
        })
    }
    load()
    const unsubscribe = subscribeGrantStatus(load)
    return () => {
      generation += 1
      unsubscribe()
    }
  }, [sessionId])

  async function revoke(): Promise<void> {
    if (sessionId === undefined || sessionId.length === 0 || busy)
      return
    setBusy(true)
    setError('')
    try {
      await setSessionGranted(sessionId, false)
    }
    catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause))
    }
    finally {
      setBusy(false)
    }
  }

  if (sessionId === undefined || sessionId.length === 0)
    return null
  if (!granted && error === '')
    return null

  return (
    <div className="dsg-dock" data-session-grant="dock">
      {granted && <span>本会话已授权</span>}
      {granted && (
        <button
          type="button"
          className="dsg-btn dsg-reject"
          disabled={busy}
          onClick={() => void revoke()}
        >
          撤销
        </button>
      )}
      {error !== '' && <span className="dsg-error" role="alert">{error}</span>}
    </div>
  )
}
