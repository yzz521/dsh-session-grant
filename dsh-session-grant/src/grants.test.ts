import { beforeEach, describe, expect, it } from 'vitest'
import { clear, grant, has, revoke } from './grants.js'

const SESSION_A = 'session-a'
const SESSION_B = 'session-b'

describe('session grants', () => {
  beforeEach(() => {
    clear(SESSION_A)
    clear(SESSION_B)
  })

  it('grants a session and hits only that id', () => {
    expect(has(SESSION_A)).toBe(false)
    grant(SESSION_A)
    expect(has(SESSION_A)).toBe(true)
    expect(has(SESSION_B)).toBe(false)
    grant(SESSION_A)
    expect(has(SESSION_A)).toBe(true)
  })

  it('revoke drops the grant', () => {
    grant(SESSION_A)
    revoke(SESSION_A)
    expect(has(SESSION_A)).toBe(false)
    revoke(SESSION_A)
    expect(has(SESSION_A)).toBe(false)
  })

  it('clear removes one session and keeps the other', () => {
    grant(SESSION_A)
    grant(SESSION_B)
    clear(SESSION_A)
    expect(has(SESSION_A)).toBe(false)
    expect(has(SESSION_B)).toBe(true)
    clear(SESSION_B)
    expect(has(SESSION_B)).toBe(false)
  })
})
