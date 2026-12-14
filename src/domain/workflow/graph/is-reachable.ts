import type { AdjacencyList } from './adjacency-list'

export function isReachable(
  adjacencyList: AdjacencyList,
  sourceId: string,
  targetId: string,
): boolean {
  if (!adjacencyList.has(sourceId) || !adjacencyList.has(targetId)) {
    return false
  }

  if (sourceId === targetId) {
    return true
  }

  const visited = new Set<string>([sourceId])
  const queue: string[] = [sourceId]
  let head = 0

  while (head < queue.length) {
    const currentNodeId = queue[head]
    head += 1

    if (currentNodeId === undefined) {
      continue
    }

    const outgoingEdges = adjacencyList.get(currentNodeId) ?? []

    for (const edge of outgoingEdges) {
      if (edge.target === targetId) {
        return true
      }

      if (!visited.has(edge.target)) {
        visited.add(edge.target)
        queue.push(edge.target)
      }
    }
  }

  return false
}
