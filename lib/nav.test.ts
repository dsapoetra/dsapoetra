import { describe, expect, it } from 'vitest'
import { activeHref } from './nav'

describe('activeHref', () => {
  it('marks nothing on the homepage', () => {
    expect(activeHref('/')).toBeNull()
  })

  it('marks the owning section for a piece at its own URL', () => {
    expect(activeHref('/creation/strangling-a-monolith')).toBe('/#work')
    expect(activeHref('/notes/outbox-pattern')).toBe('/#writing')
    expect(activeHref('/poems/ledger')).toBeNull()
  })

  /*
   * Prefix matching has to be by segment. Substring matching would let
   * `/notes` claim a future `/notebooks` and mark the wrong section.
   */
  it('does not claim a route that merely starts with the same letters', () => {
    expect(activeHref('/notebooks')).toBeNull()
    expect(activeHref('/creations')).toBeNull()
  })
})
