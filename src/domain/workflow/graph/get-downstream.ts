import type { AdjacencyList } from './adjacency-list'

export function getDownstream(adjacencyList: AdjacencyList, nodeId: string): string[] {
  if (!adjacencyList.has(nodeId)) {
    return []
  }

  const visited = new Set<string>()
  const queue: string[] = [nodeId]
  const downstream: string[] = []
  let head = 0

  visited.add(nodeId)

  while (head < queue.length) {
    const currentNodeId = queue[head]
    head += 1

    if (currentNodeId === undefined) {
      continue
    }

    const outgoingEdges = adjacencyList.get(currentNodeId) ?? []

    for (const edge of outgoingEdges) {
      if (visited.has(edge.target)) {
        continue
      }

      visited.add(edge.target)
      queue.push(edge.target)
      downstream.push(edge.target)
    }
  }

  return downstream
}
