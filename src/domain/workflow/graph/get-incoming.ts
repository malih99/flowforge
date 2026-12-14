import type { WorkflowEdge } from '../models/workflow-edge'
import type { AdjacencyList } from './adjacency-list'

export function getIncoming(adjacencyList: AdjacencyList, nodeId: string): WorkflowEdge[] {
  const incomingEdges: WorkflowEdge[] = []

  for (const edges of adjacencyList.values()) {
    for (const edge of edges) {
      if (edge.target === nodeId) {
        incomingEdges.push(edge)
      }
    }
  }

  return incomingEdges
}
