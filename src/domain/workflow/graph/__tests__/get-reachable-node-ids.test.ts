import { describe, expect, it } from 'vitest'
import { getReachableNodeIds } from '../get-reachable-node-ids'

describe('getReachableNodeIds', () => {
  const adjacencyMap = new Map([
    ['start', ['action']],
    ['action', ['condition']],
    ['condition', ['end']],
    ['end', []],
    ['isolated', []],
  ])

  it('returns the start node and all reachable nodes', () => {
    expect(getReachableNodeIds(adjacencyMap, 'start')).toEqual(
      new Set(['start', 'action', 'condition', 'end']),
    )
  })

  it('returns a set containing only the start node when it has no outgoing edges', () => {
    expect(getReachableNodeIds(adjacencyMap, 'isolated')).toEqual(new Set(['isolated']))
  })

  it('includes the start node when it does not exist in the adjacency map', () => {
    expect(getReachableNodeIds(adjacencyMap, 'unknown')).toEqual(new Set(['unknown']))
  })

  it('handles cycles without entering an infinite loop', () => {
    const cyclicAdjacencyMap = new Map([
      ['a', ['b']],
      ['b', ['a']],
      ['c', []],
    ])

    expect(getReachableNodeIds(cyclicAdjacencyMap, 'a')).toEqual(new Set(['a', 'b']))
  })

  it('does not mutate the adjacency map', () => {
    const originalEntries = [...adjacencyMap.entries()]

    getReachableNodeIds(adjacencyMap, 'start')

    expect([...adjacencyMap.entries()]).toEqual(originalEntries)
  })
})
