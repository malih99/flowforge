import type { Workflow } from '../models/workflow'

export function updateNodeLabel(workflow: Workflow, nodeId: string, label: string): Workflow {
  const node = workflow.nodes.find((item) => item.id === nodeId)

  if (!node) {
    return workflow
  }

  return {
    ...workflow,
    nodes: workflow.nodes.map((item) => (item.id === nodeId ? { ...item, label } : item)),
  }
}
