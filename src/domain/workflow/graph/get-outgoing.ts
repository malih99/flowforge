import type { WorkflowEdge } from '../models/workflow-edge'
import type { AdjacencyList } from './adjacency-list'

export function getOutgoing(adjacencyList: AdjacencyList, nodeId: string): WorkflowEdge[] {
  return adjacencyList.get(nodeId) ?? []
}
