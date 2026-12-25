import { describe, expect, it } from 'vitest'
import { createConditionConfig } from '../create-condition-config'

describe('createConditionConfig', () => {
  it('creates a condition config with the default operator', () => {
    const config = createConditionConfig()

    expect(config.operator).toBe('equal')
  })

  it('creates literal operands with empty string values', () => {
    const config = createConditionConfig()

    expect(config.leftOperand).toEqual({
      kind: 'literal',
      value: '',
    })

    expect(config.rightOperand).toEqual({
      kind: 'literal',
      value: '',
    })
  })
})
