import type { Workflow } from '../models/workflow'
import type { WorkflowEdge } from '../models/workflow-edge'

export type AdjacencyList = Map<string, WorkflowEdge[]>

export function createAdjacencyList(workflow: Workflow): AdjacencyList {
  const adjacencyList: AdjacencyList = new Map()

  for (const node of workflow.nodes) {
    adjacencyList.set(node.id, [])
  }

  for (const edge of workflow.edges) {
    const outgoingEdges = adjacencyList.get(edge.source)

    if (outgoingEdges) {
      outgoingEdges.push(edge)
    }
  }

  return adjacencyList
}
