import { describe, expect, it } from 'vitest'
import type { AdjacencyList } from '../adjacency-list'
import { getDownstream } from '../get-downstream'

describe('getDownstream', () => {
  const adjacencyList: AdjacencyList = new Map([
    ['start', [{ id: '1', source: 'start', target: 'action' }]],
    ['action', [{ id: '2', source: 'action', target: 'condition' }]],
    [
      'condition',
      [
        { id: '3', source: 'condition', target: 'success' },
        { id: '4', source: 'condition', target: 'failure' },
      ],
    ],
    ['success', [{ id: '5', source: 'success', target: 'end' }]],
    ['failure', []],
    ['end', []],
    ['isolated', []],
  ])

  it('returns all downstream nodes in breadth-first order', () => {
    expect(getDownstream(adjacencyList, 'start')).toEqual([
      'action',
      'condition',
      'success',
      'failure',
      'end',
    ])
  })

  it('does not include the source node in the result', () => {
    expect(getDownstream(adjacencyList, 'action')).not.toContain('action')
  })

  it('returns an empty array for a node without outgoing edges', () => {
    expect(getDownstream(adjacencyList, 'isolated')).toEqual([])
  })

  it('returns an empty array for an unknown node', () => {
    expect(getDownstream(adjacencyList, 'unknown')).toEqual([])
  })

  it('returns each downstream node only once', () => {
    const sharedTargetGraph: AdjacencyList = new Map([
      ['start', [{ id: '1', source: 'start', target: 'a' }]],
      [
        'a',
        [
          { id: '2', source: 'a', target: 'c' },
          { id: '3', source: 'a', target: 'b' },
        ],
      ],
      ['b', [{ id: '4', source: 'b', target: 'c' }]],
      ['c', []],
    ])

    const result = getDownstream(sharedTargetGraph, 'start')

    expect(result).toEqual(['a', 'c', 'b'])
    expect(new Set(result).size).toBe(result.length)
  })

  it('handles cycles without including the source node', () => {
    const cyclicGraph: AdjacencyList = new Map([
      ['a', [{ id: '1', source: 'a', target: 'b' }]],
      ['b', [{ id: '2', source: 'b', target: 'c' }]],
      ['c', [{ id: '3', source: 'c', target: 'a' }]],
    ])

    expect(getDownstream(cyclicGraph, 'a')).toEqual(['b', 'c'])
  })

  it('does not mutate the adjacency list', () => {
    const originalEntries = [...adjacencyList.entries()]

    getDownstream(adjacencyList, 'start')

    expect([...adjacencyList.entries()]).toEqual(originalEntries)
  })
})
