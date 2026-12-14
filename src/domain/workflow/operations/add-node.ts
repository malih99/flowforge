import type { WorkflowNode } from '../models/workflow-node'
import type { Workflow } from '../models/workflow'

export function addNode(workflow: Workflow, node: WorkflowNode): Workflow {
  const hasDuplicateId = workflow.nodes.some((existingNode) => existingNode.id === node.id)

  if (hasDuplicateId) {
    return workflow
  }

  return {
    ...workflow,
    nodes: [...workflow.nodes, node],
  }
}
