import { describe, expect, it } from 'vitest'
import type { AdjacencyList } from '../adjacency-list'
import { hasCycle } from '../has-cycle'

describe('hasCycle', () => {
  it('returns false for an empty graph', () => {
    const adjacencyList: AdjacencyList = new Map()

    expect(hasCycle(adjacencyList)).toBe(false)
  })

  it('returns false for a graph without cycles', () => {
    const adjacencyList: AdjacencyList = new Map([
      ['start', [{ id: '1', source: 'start', target: 'action' }]],
      ['action', [{ id: '2', source: 'action', target: 'end' }]],
      ['end', []],
    ])

    expect(hasCycle(adjacencyList)).toBe(false)
  })

  it('returns true for a simple cycle', () => {
    const adjacencyList: AdjacencyList = new Map([
      ['a', [{ id: '1', source: 'a', target: 'b' }]],
      ['b', [{ id: '2', source: 'b', target: 'a' }]],
    ])

    expect(hasCycle(adjacencyList)).toBe(true)
  })

  it('returns true for a self-loop', () => {
    const adjacencyList: AdjacencyList = new Map([['a', [{ id: '1', source: 'a', target: 'a' }]]])

    expect(hasCycle(adjacencyList)).toBe(true)
  })

  it('returns true for a cycle in a larger graph', () => {
    const adjacencyList: AdjacencyList = new Map([
      ['start', [{ id: '1', source: 'start', target: 'a' }]],
      ['a', [{ id: '2', source: 'a', target: 'b' }]],
      ['b', [{ id: '3', source: 'b', target: 'c' }]],
      ['c', [{ id: '4', source: 'c', target: 'a' }]],
      ['end', []],
    ])

    expect(hasCycle(adjacencyList)).toBe(true)
  })

  it('detects a cycle in a disconnected component', () => {
    const adjacencyList: AdjacencyList = new Map([
      ['start', [{ id: '1', source: 'start', target: 'end' }]],
      ['end', []],
      ['a', [{ id: '2', source: 'a', target: 'b' }]],
      ['b', [{ id: '3', source: 'b', target: 'a' }]],
    ])

    expect(hasCycle(adjacencyList)).toBe(true)
  })

  it('does not mutate the adjacency list', () => {
    const adjacencyList: AdjacencyList = new Map([
      ['a', [{ id: '1', source: 'a', target: 'b' }]],
      ['b', [{ id: '2', source: 'b', target: 'a' }]],
    ])

    const originalEntries = [...adjacencyList.entries()]

    hasCycle(adjacencyList)

    expect([...adjacencyList.entries()]).toEqual(originalEntries)
  })
})
