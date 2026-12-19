import type { ActionConfig } from '../models/action-config'
import type { ConditionConfig } from '../models/condition-config'
import type { Workflow } from '../models/workflow'

export function updateNodeConfig(workflow: Workflow, nodeId: string, config: ActionConfig): Workflow

export function updateNodeConfig(
  workflow: Workflow,
  nodeId: string,
  config: ConditionConfig,
): Workflow

export function updateNodeConfig(
  workflow: Workflow,
  nodeId: string,
  config: ActionConfig | ConditionConfig,
): Workflow

export function updateNodeConfig(
  workflow: Workflow,
  nodeId: string,
  config: ActionConfig | ConditionConfig,
): Workflow {
  const node = workflow.nodes.find((item) => item.id === nodeId)

  if (!node) {
    return workflow
  }

  if (node.type === 'action') {
    if (!isActionConfig(config)) {
      return workflow
    }

    return {
      ...workflow,
      nodes: workflow.nodes.map((item) =>
        item.id === nodeId && item.type === 'action' ? { ...item, config: { ...config } } : item,
      ),
    }
  }

  if (node.type === 'condition') {
    if (!isConditionConfig(config)) {
      return workflow
    }

    return {
      ...workflow,
      nodes: workflow.nodes.map((item) =>
        item.id === nodeId && item.type === 'condition' ? { ...item, config: { ...config } } : item,
      ),
    }
  }

  return workflow
}

function isActionConfig(config: ActionConfig | ConditionConfig): config is ActionConfig {
  return 'operation' in config
}

function isConditionConfig(config: ActionConfig | ConditionConfig): config is ConditionConfig {
  return 'operator' in config
}
