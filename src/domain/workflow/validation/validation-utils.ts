import type { WorkflowEdge } from '../models/workflow-edge'
import type { WorkflowNode } from '../models/workflow-node'

export function createAdjacencyMap(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
): Map<string, string[]> {
  const adjacencyMap = new Map<string, string[]>()

  for (const node of nodes) {
    adjacencyMap.set(node.id, [])
  }

  for (const edge of edges) {
    const targets = adjacencyMap.get(edge.source)

    if (!targets || !adjacencyMap.has(edge.target)) {
      continue
    }

    targets.push(edge.target)
  }

  return adjacencyMap
}

export function hasCycle(adjacencyMap: Map<string, string[]>): boolean {
  const visited = new Set<string>()
  const activePath = new Set<string>()

  function visit(nodeId: string): boolean {
    if (activePath.has(nodeId)) {
      return true
    }

    if (visited.has(nodeId)) {
      return false
    }

    visited.add(nodeId)
    activePath.add(nodeId)

    const neighbors = adjacencyMap.get(nodeId) ?? []

    for (const neighbor of neighbors) {
      if (visit(neighbor)) {
        return true
      }
    }

    activePath.delete(nodeId)

    return false
  }

  for (const nodeId of adjacencyMap.keys()) {
    if (visit(nodeId)) {
      return true
    }
  }

  return false
}

export function findUnreachableNodeIds(
  adjacencyMap: Map<string, string[]>,
  startNodeId: string,
): string[] {
  const reachable = new Set<string>()
  const stack = [startNodeId]

  while (stack.length > 0) {
    const currentNodeId = stack.pop()!

    if (reachable.has(currentNodeId)) {
      continue
    }

    reachable.add(currentNodeId)

    const neighbors = adjacencyMap.get(currentNodeId) ?? []

    for (const neighbor of neighbors) {
      if (!reachable.has(neighbor)) {
        stack.push(neighbor)
      }
    }
  }

  return Array.from(adjacencyMap.keys()).filter((nodeId) => !reachable.has(nodeId))
}
