import type { WorkflowValue } from './workflow-value'

export type LiteralOperand = {
  kind: 'literal'
  value: WorkflowValue
}

export type VariableOperand = {
  kind: 'variable'
  variableName: string
}

export type ConditionOperand = LiteralOperand | VariableOperand
