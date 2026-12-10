import { describe, expect, expectTypeOf, it } from 'vitest'
import type { ConditionConfig } from '../condition-config'
import type { ConditionOperand } from '../../types/condition-operand'

describe('ConditionConfig', () => {
  it('supports all defined condition operators', () => {
    expectTypeOf<ConditionConfig['operator']>().toEqualTypeOf<
      'equal' | 'greater-than' | 'contains'
    >()
  })

  it('supports literal operands', () => {
    const operand: ConditionOperand = {
      kind: 'literal',
      value: 18,
    }

    expect(operand.kind).toBe('literal')

    if (operand.kind === 'literal') {
      expect(operand.value).toBe(18)
    }
  })

  it('supports variable reference operands', () => {
    const operand: ConditionOperand = {
      kind: 'variable',
      variableName: 'age',
    }

    expect(operand.kind).toBe('variable')

    if (operand.kind === 'variable') {
      expect(operand.variableName).toBe('age')
    }
  })

  it('supports conditions with literal operands', () => {
    const config: ConditionConfig = {
      operator: 'greater-than',
      leftOperand: {
        kind: 'literal',
        value: 18,
      },
      rightOperand: {
        kind: 'literal',
        value: 21,
      },
    }

    expect(config.operator).toBe('greater-than')
    expect(config.leftOperand.kind).toBe('literal')
    expect(config.rightOperand.kind).toBe('literal')
  })

  it('supports conditions with variable reference operands', () => {
    const config: ConditionConfig = {
      operator: 'equal',
      leftOperand: {
        kind: 'variable',
        variableName: 'status',
      },
      rightOperand: {
        kind: 'literal',
        value: 'active',
      },
    }

    expect(config.operator).toBe('equal')
    expect(config.leftOperand.kind).toBe('variable')
    expect(config.rightOperand.kind).toBe('literal')
  })
})
