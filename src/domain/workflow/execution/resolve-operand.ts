import type { ConditionOperand } from '../types/condition-operand'
import type { WorkflowValue } from '../types/workflow-value'
import type { ExecutionError } from './types/execution-error'

export type OperandResolution = { value: WorkflowValue } | { error: ExecutionError }

export function resolveOperand(
  operand: ConditionOperand,
  variables: Record<string, WorkflowValue>,
  nodeId: string,
): OperandResolution {
  if (operand.kind === 'literal') {
    return { value: operand.value }
  }

  const value = variables[operand.variableName]

  if (value === undefined) {
    return {
      error: {
        code: 'UNDEFINED_VARIABLE',
        message: `Variable "${operand.variableName}" is not defined`,
        nodeId,
      },
    }
  }

  return { value }
}
