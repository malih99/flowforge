import type { Workflow } from '../models/workflow'

export function disconnect(workflow: Workflow, edgeId: string): Workflow {
  const edgeExists = workflow.edges.some((edge) => edge.id === edgeId)

  if (!edgeExists) {
    return workflow
  }

  return {
    ...workflow,
    edges: workflow.edges.filter((edge) => edge.id !== edgeId),
  }
}
