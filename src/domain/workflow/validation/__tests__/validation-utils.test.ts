import { describe, expect, it } from 'vitest'
import type { WorkflowNode } from '../../models/workflow-node'
import type { WorkflowEdge } from '../../models/workflow-edge'
import { createAdjacencyMap, findUnreachableNodeIds, hasCycle } from '../validation-utils'

const nodes: WorkflowNode[] = [
  {
    id: 'start',
    type: 'start',
    label: 'Start',
    position: { x: 0, y: 0 },
    config: { initialValues: {} },
  },
  {
    id: 'action',
    type: 'action',
    label: 'Action',
    position: { x: 0, y: 0 },
    config: {
      operation: 'set-variable',
      variableName: 'count',
      value: 1,
    },
  },
  {
    id: 'end',
    type: 'end',
    label: 'End',
    position: { x: 0, y: 0 },
  },
]

describe('createAdjacencyMap', () => {
  it('should create an adjacency map from valid edges', () => {
    const edges: WorkflowEdge[] = [
      { id: 'e1', source: 'start', target: 'action' },
      { id: 'e2', source: 'action', target: 'end' },
    ]

    const result = createAdjacencyMap(nodes, edges)

    expect(result).toEqual(
      new Map([
        ['start', ['action']],
        ['action', ['end']],
        ['end', []],
      ]),
    )
  })

  it('should ignore edges with invalid source or target', () => {
    const edges: WorkflowEdge[] = [
      { id: 'e1', source: 'missing', target: 'action' },
      { id: 'e2', source: 'start', target: 'missing' },
    ]

    const result = createAdjacencyMap(nodes, edges)

    expect(result.get('start')).toEqual([])
    expect(result.get('action')).toEqual([])
  })
})

describe('hasCycle', () => {
  it('should return false when the graph has no cycle', () => {
    const adjacencyMap = new Map([
      ['start', ['action']],
      ['action', ['end']],
      ['end', []],
    ])

    expect(hasCycle(adjacencyMap)).toBe(false)
  })

  it('should return true when the graph contains a cycle', () => {
    const adjacencyMap = new Map([
      ['a', ['b']],
      ['b', ['c']],
      ['c', ['a']],
    ])

    expect(hasCycle(adjacencyMap)).toBe(true)
  })

  it('should detect a cycle in a disconnected component', () => {
    const adjacencyMap = new Map([
      ['start', ['end']],
      ['end', []],
      ['a', ['b']],
      ['b', ['a']],
    ])

    expect(hasCycle(adjacencyMap)).toBe(true)
  })

  it('should return false for a graph with shared descendants', () => {
    const adjacencyMap = new Map([
      ['a', ['b', 'c']],
      ['b', ['d']],
      ['c', ['d']],
      ['d', []],
    ])

    expect(hasCycle(adjacencyMap)).toBe(false)
  })
})

describe('findUnreachableNodeIds', () => {
  it('should return an empty array when all nodes are reachable', () => {
    const adjacencyMap = new Map([
      ['start', ['action']],
      ['action', ['end']],
      ['end', []],
    ])

    expect(findUnreachableNodeIds(adjacencyMap, 'start')).toEqual([])
  })

  it('should return nodes that cannot be reached from Start', () => {
    const adjacencyMap = new Map([
      ['start', ['action']],
      ['action', []],
      ['end', []],
      ['isolated', []],
    ])

    expect(findUnreachableNodeIds(adjacencyMap, 'start')).toEqual(['end', 'isolated'])
  })

  it('should handle cycles without getting stuck', () => {
    const adjacencyMap = new Map([
      ['start', ['a']],
      ['a', ['b']],
      ['b', ['a']],
      ['end', []],
    ])

    expect(findUnreachableNodeIds(adjacencyMap, 'start')).toEqual(['end'])
  })
})
