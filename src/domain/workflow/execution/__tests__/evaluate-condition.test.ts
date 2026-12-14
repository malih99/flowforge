import { describe, expect, it } from 'vitest'
import type { ConditionNode } from '../../models/workflow-node'
import { evaluateCondition } from '../evaluate-condition'

function createConditionNode(
  operator: ConditionNode['config']['operator'],
  left: ConditionNode['config']['leftOperand'],
  right: ConditionNode['config']['rightOperand'],
): ConditionNode {
  return {
    id: 'condition-1',
    type: 'condition',
    label: 'Test Condition',
    position: { x: 0, y: 0 },
    config: {
      operator,
      leftOperand: left,
      rightOperand: right,
    },
  }
}

describe('evaluateCondition', () => {
  it('should evaluate an equal condition as true', () => {
    const node = createConditionNode(
      'equal',
      { kind: 'literal', value: 10 },
      { kind: 'literal', value: 10 },
    )

    expect(evaluateCondition(node, {})).toEqual({ value: true })
  })

  it('should evaluate different primitive types as not equal', () => {
    const node = createConditionNode(
      'equal',
      { kind: 'literal', value: 10 },
      { kind: 'literal', value: '10' },
    )

    expect(evaluateCondition(node, {})).toEqual({ value: false })
  })

  it('should evaluate a greater-than condition', () => {
    const node = createConditionNode(
      'greater-than',
      { kind: 'literal', value: 15 },
      { kind: 'literal', value: 10 },
    )

    expect(evaluateCondition(node, {})).toEqual({ value: true })
  })

  it('should return an error when greater-than operands are not numbers', () => {
    const node = createConditionNode(
      'greater-than',
      { kind: 'literal', value: '15' },
      { kind: 'literal', value: 10 },
    )

    expect(evaluateCondition(node, {})).toEqual({
      error: {
        code: 'INVALID_OPERAND_TYPE',
        message: 'Greater-than condition requires both operands to be numbers',
        nodeId: 'condition-1',
      },
    })
  })

  it('should evaluate a contains condition', () => {
    const node = createConditionNode(
      'contains',
      { kind: 'literal', value: 'FlowForge' },
      { kind: 'literal', value: 'Forge' },
    )

    expect(evaluateCondition(node, {})).toEqual({ value: true })
  })

  it('should return an error when contains operands are not strings', () => {
    const node = createConditionNode(
      'contains',
      { kind: 'literal', value: 100 },
      { kind: 'literal', value: '00' },
    )

    expect(evaluateCondition(node, {})).toEqual({
      error: {
        code: 'INVALID_OPERAND_TYPE',
        message: 'Contains condition requires both operands to be strings',
        nodeId: 'condition-1',
      },
    })
  })

  it('should resolve variable operands before evaluating the condition', () => {
    const node = createConditionNode(
      'greater-than',
      { kind: 'variable', variableName: 'score' },
      { kind: 'literal', value: 50 },
    )

    expect(evaluateCondition(node, { score: 75 })).toEqual({ value: true })
  })

  it('should propagate an undefined variable error', () => {
    const node = createConditionNode(
      'equal',
      { kind: 'variable', variableName: 'missing' },
      { kind: 'literal', value: 10 },
    )

    expect(evaluateCondition(node, {})).toEqual({
      error: {
        code: 'UNDEFINED_VARIABLE',
        message: 'Variable "missing" is not defined',
        nodeId: 'condition-1',
      },
    })
  })
})
