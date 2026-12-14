import { describe, expect, it } from 'vitest'
import type { AdjacencyList } from '../adjacency-list'
import { getUpstream } from '../get-upstream'

describe('getUpstream', () => {
  it('returns all upstream nodes in breadth-first order', () => {
    const adjacencyList: AdjacencyList = new Map([
      [
        'start',
        [
          { id: 'e1', source: 'start', target: 'left' },
          { id: 'e2', source: 'start', target: 'right' },
        ],
      ],
      ['left', [{ id: 'e3', source: 'left', target: 'merge' }]],
      ['right', [{ id: 'e4', source: 'right', target: 'merge' }]],
      ['merge', [{ id: 'e5', source: 'merge', target: 'end' }]],
      ['end', []],
    ])

    expect(getUpstream(adjacencyList, 'end')).toEqual(['merge', 'left', 'right', 'start'])
  })

  it('does not include the target node', () => {
    const adjacencyList: AdjacencyList = new Map([
      ['start', [{ id: 'e1', source: 'start', target: 'end' }]],
      ['end', []],
    ])

    expect(getUpstream(adjacencyList, 'end')).not.toContain('end')
  })

  it('returns an empty array when the node has no incoming edges', () => {
    const adjacencyList: AdjacencyList = new Map([
      ['start', []],
      ['end', []],
    ])

    expect(getUpstream(adjacencyList, 'start')).toEqual([])
  })

  it('returns an empty array for an unknown node', () => {
    const adjacencyList: AdjacencyList = new Map([['start', []]])

    expect(getUpstream(adjacencyList, 'unknown')).toEqual([])
  })

  it('does not return duplicate nodes in converging paths', () => {
    const adjacencyList: AdjacencyList = new Map([
      [
        'start',
        [
          { id: 'e1', source: 'start', target: 'left' },
          { id: 'e2', source: 'start', target: 'right' },
        ],
      ],
      ['left', [{ id: 'e3', source: 'left', target: 'merge' }]],
      ['right', [{ id: 'e4', source: 'right', target: 'merge' }]],
      ['merge', []],
    ])

    expect(getUpstream(adjacencyList, 'merge')).toEqual(['left', 'right', 'start'])
  })

  it('handles cycles without entering an infinite loop', () => {
    const adjacencyList: AdjacencyList = new Map([
      ['a', [{ id: 'e1', source: 'a', target: 'b' }]],
      ['b', [{ id: 'e2', source: 'b', target: 'c' }]],
      ['c', [{ id: 'e3', source: 'c', target: 'a' }]],
    ])

    expect(getUpstream(adjacencyList, 'a')).toEqual(['c', 'b'])
  })

  it('does not mutate the adjacency list', () => {
    const adjacencyList: AdjacencyList = new Map([
      ['start', [{ id: 'e1', source: 'start', target: 'end' }]],
      ['end', []],
    ])
    const originalEntries = [...adjacencyList.entries()]

    getUpstream(adjacencyList, 'end')

    expect([...adjacencyList.entries()]).toEqual(originalEntries)
  })
})
