import type { WorkflowNode } from '../models/workflow-node'
import type { ValidationError } from './validation-error'
import type { WorkflowValue } from '../types/workflow-value'

const VALID_OPERATORS = ['equal', 'greater-than', 'contains'] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isWorkflowValue(value: unknown): value is WorkflowValue {
  if (typeof value === 'string' || typeof value === 'boolean') {
    return true
  }

  return typeof value === 'number' && Number.isFinite(value)
}

function isValidVariableName(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isValidOperand(value: unknown): boolean {
  if (!isRecord(value)) {
    return false
  }

  if (value.kind === 'literal') {
    return isWorkflowValue(value.value)
  }

  if (value.kind === 'variable') {
    return isValidVariableName(value.variableName)
  }

  return false
}

function createConfigError(
  nodeId: string,
  message: string,
  code: ValidationError['code'] = 'INVALID_NODE_CONFIG',
): ValidationError {
  return {
    code,
    message,
    nodeId,
  }
}

export function validateNodeConfig(node: WorkflowNode): ValidationError[] {
  const errors: ValidationError[] = []

  if (node.type === 'end') {
    return errors
  }

  const config: unknown = node.config

  if (!isRecord(config)) {
    return [createConfigError(node.id, `Node "${node.id}" has an invalid configuration.`)]
  }

  if (node.type === 'start') {
    const initialValues = config.initialValues

    if (!isRecord(initialValues)) {
      errors.push(
        createConfigError(node.id, `Start node "${node.id}" must have valid initial values.`),
      )

      return errors
    }

    for (const [variableName, value] of Object.entries(initialValues)) {
      if (!isValidVariableName(variableName) || !isWorkflowValue(value)) {
        errors.push(
          createConfigError(
            node.id,
            `Start node "${node.id}" contains an invalid initial value for "${variableName}".`,
          ),
        )
      }
    }

    return errors
  }

  if (node.type === 'action') {
    if (!isValidVariableName(config.variableName)) {
      errors.push(
        createConfigError(node.id, `Action node "${node.id}" must have a valid variable name.`),
      )
    }

    switch (config.operation) {
      case 'set-variable': {
        if (!isWorkflowValue(config.value)) {
          errors.push(
            createConfigError(node.id, `Set Variable action "${node.id}" must have a valid value.`),
          )
        }

        break
      }

      case 'increment-number': {
        if (typeof config.amount !== 'number' || !Number.isFinite(config.amount)) {
          errors.push(
            createConfigError(
              node.id,
              `Increment Number action "${node.id}" must have a finite numeric amount.`,
            ),
          )
        }

        break
      }

      case 'append-text': {
        if (typeof config.text !== 'string') {
          errors.push(
            createConfigError(node.id, `Append Text action "${node.id}" must have a string value.`),
          )
        }

        break
      }

      default: {
        errors.push(
          createConfigError(node.id, `Action node "${node.id}" has an unsupported operation.`),
        )
      }
    }

    return errors
  }

  if (node.type === 'condition') {
    if (
      typeof config.operator !== 'string' ||
      !VALID_OPERATORS.includes(config.operator as (typeof VALID_OPERATORS)[number])
    ) {
      errors.push(
        createConfigError(node.id, `Condition node "${node.id}" has an unsupported operator.`),
      )
    }

    if (!isValidOperand(config.leftOperand)) {
      errors.push(
        createConfigError(
          node.id,
          `Condition node "${node.id}" has an invalid left operand.`,
          'INVALID_CONDITION_OPERAND',
        ),
      )
    }

    if (!isValidOperand(config.rightOperand)) {
      errors.push(
        createConfigError(
          node.id,
          `Condition node "${node.id}" has an invalid right operand.`,
          'INVALID_CONDITION_OPERAND',
        ),
      )
    }
  }

  return errors
}
