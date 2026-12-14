import type { Workflow } from '../models/workflow'
import type { WorkflowEdge } from '../models/workflow-edge'

export function connect(workflow: Workflow, edge: WorkflowEdge): Workflow {
  const sourceExists = workflow.nodes.some((node) => node.id === edge.source)
  const targetExists = workflow.nodes.some((node) => node.id === edge.target)

  if (!sourceExists || !targetExists) {
    return workflow
  }

  const hasDuplicateId = workflow.edges.some((existingEdge) => existingEdge.id === edge.id)

  const hasDuplicateConnection = workflow.edges.some(
    (existingEdge) =>
      existingEdge.source === edge.source &&
      existingEdge.target === edge.target &&
      existingEdge.branch === edge.branch,
  )

  if (hasDuplicateId || hasDuplicateConnection) {
    return workflow
  }

  return {
    ...workflow,
    edges: [...workflow.edges, edge],
  }
}
