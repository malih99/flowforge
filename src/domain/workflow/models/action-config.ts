import type { ActionOperation } from '../types/action-operation'
import type { WorkflowValue } from '../types/workflow-value'

export type SetVariableConfig = {
  operation: 'set-variable'
  variableName: string
  value: WorkflowValue
}

export type IncrementNumberConfig = {
  operation: 'increment-number'
  variableName: string
  amount: number
}

export type AppendTextConfig = {
  operation: 'append-text'
  variableName: string
  text: string
}

type ActionConfigByOperation = {
  'set-variable': SetVariableConfig
  'increment-number': IncrementNumberConfig
  'append-text': AppendTextConfig
}

export type ActionConfig = ActionConfigByOperation[ActionOperation]
