import type { ActionConfig } from './action-config'
import type { ConditionConfig } from './condition-config'
import type { WorkflowValue } from '../types/workflow-value'

export type StartNode = {
  id: string
  type: 'start'
  label: string
  config: {
    initialValues: Record<string, WorkflowValue>
  }
}

export type ActionNode = {
  id: string
  type: 'action'
  label: string
  config: ActionConfig
}

export type ConditionNode = {
  id: string
  type: 'condition'
  label: string
  config: ConditionConfig
}

export type EndNode = {
  id: string
  type: 'end'
  label: string
}

export type WorkflowNode = StartNode | ActionNode | ConditionNode | EndNode
