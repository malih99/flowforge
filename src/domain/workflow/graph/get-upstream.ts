import type { AdjacencyList } from './adjacency-list'

export function getUpstream(adjacencyList: AdjacencyList, nodeId: string): string[] {
  if (!adjacencyList.has(nodeId)) {
    return []
  }

  const visited = new Set<string>()
  const queue: string[] = [nodeId]
  const upstream: string[] = []
  let head = 0

  visited.add(nodeId)

  while (head < queue.length) {
    const currentNodeId = queue[head]
    head += 1

    if (currentNodeId === undefined) {
      continue
    }

    for (const [sourceId, edges] of adjacencyList) {
      const hasIncomingEdge = edges.some((edge) => edge.target === currentNodeId)

      if (!hasIncomingEdge || visited.has(sourceId)) {
        continue
      }

      visited.add(sourceId)
      queue.push(sourceId)
      upstream.push(sourceId)
    }
  }

  return upstream
}
