export function getReachableNodeIds(
  adjacencyMap: Map<string, string[]>,
  startNodeId: string,
): Set<string> {
  const reachableNodeIds = new Set<string>()
  const stack = [startNodeId]

  while (stack.length > 0) {
    const currentNodeId = stack.pop()

    if (currentNodeId === undefined || reachableNodeIds.has(currentNodeId)) {
      continue
    }

    reachableNodeIds.add(currentNodeId)

    const neighbors = adjacencyMap.get(currentNodeId) ?? []

    for (const neighbor of neighbors) {
      if (!reachableNodeIds.has(neighbor)) {
        stack.push(neighbor)
      }
    }
  }

  return reachableNodeIds
}
