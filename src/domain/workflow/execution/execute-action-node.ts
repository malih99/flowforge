import type { ActionNode } from '../models/workflow-node'
import type { WorkflowValue } from '../types/workflow-value'
import type { ExecutionError } from './types/execution-error'

export function executeActionNode(
  node: ActionNode,
  variables: Record<string, WorkflowValue>,
): ExecutionError | null {
  const { config } = node

  switch (config.operation) {
    case 'set-variable': {
      variables[config.variableName] = config.value
      return null
    }

    case 'increment-number': {
      const currentValue = variables[config.variableName]

      if (currentValue === undefined) {
        return {
          code: 'UNDEFINED_VARIABLE',
          message: `Variable "${config.variableName}" is not defined`,
          nodeId: node.id,
        }
      }

      if (typeof currentValue !== 'number') {
        return {
          code: 'INVALID_VARIABLE_TYPE',
          message: `Variable "${config.variableName}" must be a number`,
          nodeId: node.id,
        }
      }

      const result = currentValue + config.amount

      if (!Number.isFinite(result)) {
        return {
          code: 'INVALID_OPERATION_RESULT',
          message: `Increment operation produced a non-finite result for variable "${config.variableName}"`,
          nodeId: node.id,
        }
      }

      variables[config.variableName] = result
      return null
    }

    case 'append-text': {
      const currentValue = variables[config.variableName]

      if (currentValue === undefined) {
        return {
          code: 'UNDEFINED_VARIABLE',
          message: `Variable "${config.variableName}" is not defined`,
          nodeId: node.id,
        }
      }

      if (typeof currentValue !== 'string') {
        return {
          code: 'INVALID_VARIABLE_TYPE',
          message: `Variable "${config.variableName}" must be a string`,
          nodeId: node.id,
        }
      }

      variables[config.variableName] = currentValue + config.text
      return null
    }
  }
}
