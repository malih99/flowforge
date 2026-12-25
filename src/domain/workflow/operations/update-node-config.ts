import type { ActionConfig } from '../models/action-config'
import type { ConditionConfig } from '../models/condition-config'
import type { StartNode } from '../models/workflow-node'
import type { Workflow } from '../models/workflow'

type StartNodeConfig = StartNode['config']

export function updateNodeConfig(
  workflow: Workflow,
  nodeId: string,
  config: StartNodeConfig,
): Workflow

export function updateNodeConfig(workflow: Workflow, nodeId: string, config: ActionConfig): Workflow

export function updateNodeConfig(
  workflow: Workflow,
  nodeId: string,
  config: ConditionConfig,
): Workflow

export function updateNodeConfig(
  workflow: Workflow,
  nodeId: string,
  config: StartNodeConfig | ActionConfig | ConditionConfig,
): Workflow

export function updateNodeConfig(
  workflow: Workflow,
  nodeId: string,
  config: StartNodeConfig | ActionConfig | ConditionConfig,
): Workflow {
  const node = workflow.nodes.find((item) => item.id === nodeId)

  if (!node) {
    return workflow
  }

  if (node.type === 'start') {
    if (!isStartNodeConfig(config)) {
      return workflow
    }

    return {
      ...workflow,
      nodes: workflow.nodes.map((item) =>
        item.id === nodeId && item.type === 'start'
          ? { ...item, config: { initialValues: { ...config.initialValues } } }
          : item,
      ),
    }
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

function isStartNodeConfig(
  config: StartNodeConfig | ActionConfig | ConditionConfig,
): config is StartNodeConfig {
  return 'initialValues' in config
}

function isActionConfig(
  config: StartNodeConfig | ActionConfig | ConditionConfig,
): config is ActionConfig {
  return 'operation' in config
}

function isConditionConfig(
  config: StartNodeConfig | ActionConfig | ConditionConfig,
): config is ConditionConfig {
  return 'operator' in config
}
