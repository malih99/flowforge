import { describe, expect, it } from 'vitest'
import type { AdjacencyList } from '../adjacency-list'
import { isReachable } from '../is-reachable'

describe('isReachable', () => {
  const adjacencyList: AdjacencyList = new Map([
    ['start', [{ id: 'edge-1', source: 'start', target: 'action' }]],
    ['action', [{ id: 'edge-2', source: 'action', target: 'condition' }]],
    ['condition', [{ id: 'edge-3', source: 'condition', target: 'end' }]],
    ['end', []],
    ['isolated', []],
  ])

  it('returns true when source and target are the same existing node', () => {
    expect(isReachable(adjacencyList, 'start', 'start')).toBe(true)
  })

  it('returns false when source and target are the same unknown node', () => {
    expect(isReachable(adjacencyList, 'unknown', 'unknown')).toBe(false)
  })

  it('returns true when target is directly reachable', () => {
    expect(isReachable(adjacencyList, 'start', 'action')).toBe(true)
  })

  it('returns true when target is reachable through multiple nodes', () => {
    expect(isReachable(adjacencyList, 'start', 'end')).toBe(true)
  })

  it('returns false when no path exists between nodes', () => {
    expect(isReachable(adjacencyList, 'start', 'isolated')).toBe(false)
  })

  it('returns false when source does not exist', () => {
    expect(isReachable(adjacencyList, 'unknown', 'end')).toBe(false)
  })

  it('returns false when target does not exist', () => {
    expect(isReachable(adjacencyList, 'start', 'unknown')).toBe(false)
  })

  it('handles cycles without entering an infinite loop', () => {
    const cyclicAdjacencyList: AdjacencyList = new Map([
      ['a', [{ id: '1', source: 'a', target: 'b' }]],
      ['b', [{ id: '2', source: 'b', target: 'a' }]],
      ['c', []],
    ])

    expect(isReachable(cyclicAdjacencyList, 'a', 'c')).toBe(false)
  })

  it('does not mutate the adjacency list', () => {
    const originalEntries = [...adjacencyList.entries()]

    isReachable(adjacencyList, 'start', 'end')

    expect([...adjacencyList.entries()]).toEqual(originalEntries)
  })
})
