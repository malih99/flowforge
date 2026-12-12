import type { ConditionNode } from '../models/workflow-node'
import type { WorkflowValue } from '../types/workflow-value'
import type { ExecutionError } from './types/execution-error'
import { resolveOperand } from './resolve-operand'

export type ConditionEvaluation = { value: boolean } | { error: ExecutionError }

export function evaluateCondition(
  node: ConditionNode,
  variables: Record<string, WorkflowValue>,
): ConditionEvaluation {
  const left = resolveOperand(node.config.leftOperand, variables, node.id)

  if ('error' in left) {
    return left
  }

  const right = resolveOperand(node.config.rightOperand, variables, node.id)

  if ('error' in right) {
    return right
  }

  switch (node.config.operator) {
    case 'equal':
      return { value: left.value === right.value }

    case 'greater-than':
      if (typeof left.value !== 'number' || typeof right.value !== 'number') {
        return {
          error: {
            code: 'INVALID_OPERAND_TYPE',
            message: 'Greater-than condition requires both operands to be numbers',
            nodeId: node.id,
          },
        }
      }

      return { value: left.value > right.value }

    case 'contains':
      if (typeof left.value !== 'string' || typeof right.value !== 'string') {
        return {
          error: {
            code: 'INVALID_OPERAND_TYPE',
            message: 'Contains condition requires both operands to be strings',
            nodeId: node.id,
          },
        }
      }

      return { value: left.value.includes(right.value) }
  }
}
