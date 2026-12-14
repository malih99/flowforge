import type { Workflow } from '../models/workflow'

export function removeNode(workflow: Workflow, nodeId: string): Workflow {
  const nodeExists = workflow.nodes.some((node) => node.id === nodeId)

  if (!nodeExists) {
    return workflow
  }

  return {
    ...workflow,
    nodes: workflow.nodes.filter((node) => node.id !== nodeId),
    edges: workflow.edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId),
  }
}
