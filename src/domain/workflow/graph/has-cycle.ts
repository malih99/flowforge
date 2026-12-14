import type { AdjacencyList } from './adjacency-list'

export function hasCycle(adjacencyList: AdjacencyList): boolean {
  const inDegree = new Map<string, number>()

  for (const nodeId of adjacencyList.keys()) {
    inDegree.set(nodeId, 0)
  }

  for (const edges of adjacencyList.values()) {
    for (const edge of edges) {
      const currentDegree = inDegree.get(edge.target)

      if (currentDegree !== undefined) {
        inDegree.set(edge.target, currentDegree + 1)
      }
    }
  }

  const queue: string[] = []

  for (const [nodeId, degree] of inDegree) {
    if (degree === 0) {
      queue.push(nodeId)
    }
  }

  let processedCount = 0
  let head = 0

  while (head < queue.length) {
    const currentNodeId = queue[head]
    head += 1

    if (currentNodeId === undefined) {
      continue
    }

    processedCount += 1

    const outgoingEdges = adjacencyList.get(currentNodeId) ?? []

    for (const edge of outgoingEdges) {
      const currentDegree = inDegree.get(edge.target)

      if (currentDegree === undefined) {
        continue
      }

      const nextDegree = currentDegree - 1
      inDegree.set(edge.target, nextDegree)

      if (nextDegree === 0) {
        queue.push(edge.target)
      }
    }
  }

  return processedCount !== adjacencyList.size
}
