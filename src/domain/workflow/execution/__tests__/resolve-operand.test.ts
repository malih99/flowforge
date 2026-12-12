import { describe, expect, it } from 'vitest'
import { resolveOperand } from '../resolve-operand'

describe('resolveOperand', () => {
  it('should resolve a string literal', () => {
    const result = resolveOperand({ kind: 'literal', value: 'hello' }, {}, 'condition-1')

    expect(result).toEqual({ value: 'hello' })
  })

  it('should resolve a numeric literal', () => {
    const result = resolveOperand({ kind: 'literal', value: 42 }, {}, 'condition-1')

    expect(result).toEqual({ value: 42 })
  })

  it('should resolve a boolean literal', () => {
    const result = resolveOperand({ kind: 'literal', value: true }, {}, 'condition-1')

    expect(result).toEqual({ value: true })
  })

  it('should resolve an existing variable', () => {
    const result = resolveOperand(
      { kind: 'variable', variableName: 'count' },
      { count: 10 },
      'condition-1',
    )

    expect(result).toEqual({ value: 10 })
  })

  it('should return an error for an undefined variable', () => {
    const result = resolveOperand({ kind: 'variable', variableName: 'missing' }, {}, 'condition-1')

    expect(result).toEqual({
      error: {
        code: 'UNDEFINED_VARIABLE',
        message: 'Variable "missing" is not defined',
        nodeId: 'condition-1',
      },
    })
  })
})
