import { describe, expect, expectTypeOf, it } from 'vitest'
import type { ActionConfig } from '../action-config'

describe('ActionConfig', () => {
  it('supports all defined action operations', () => {
    expectTypeOf<ActionConfig['operation']>().toEqualTypeOf<
      'set-variable' | 'increment-number' | 'append-text'
    >()
  })

  it('supports set-variable configuration', () => {
    const config: ActionConfig = {
      operation: 'set-variable',
      variableName: 'username',
      value: 'malih',
    }

    expect(config.operation).toBe('set-variable')
    expect(config.variableName).toBe('username')
    expect(config.value).toBe('malih')
  })

  it('supports increment-number configuration', () => {
    const config: ActionConfig = {
      operation: 'increment-number',
      variableName: 'count',
      amount: 5,
    }

    expect(config.operation).toBe('increment-number')
    expect(config.variableName).toBe('count')
    expect(config.amount).toBe(5)
  })

  it('supports append-text configuration', () => {
    const config: ActionConfig = {
      operation: 'append-text',
      variableName: 'message',
      text: 'Hello',
    }

    expect(config.operation).toBe('append-text')
    expect(config.variableName).toBe('message')
    expect(config.text).toBe('Hello')
  })
})
