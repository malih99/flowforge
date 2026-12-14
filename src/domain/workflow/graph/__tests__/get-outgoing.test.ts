import { describe, expect, it } from 'vitest'
import type { WorkflowEdge } from '../../models/workflow-edge'
import type { AdjacencyList } from '../adjacency-list'
import { getOutgoing } from '../get-outgoing'

describe('getOutgoing', () => {
  const edge1: WorkflowEdge = {
    id: 'edge-1',
    source: 'start-1',
    target: 'action-1',
  }

  const edge2: WorkflowEdge = {
    id: 'edge-2',
    source: 'start-1',
    target: 'condition-1',
  }

  const adjacencyList: AdjacencyList = new Map([
    ['start-1', [edge1, edge2]],
    ['action-1', []],
    ['condition-1', []],
  ])

  it('returns all outgoing edges of a node', () => {
    expect(getOutgoing(adjacencyList, 'start-1')).toEqual([edge1, edge2])
  })

  it('returns an empty array for a node without outgoing edges', () => {
    expect(getOutgoing(adjacencyList, 'action-1')).toEqual([])
  })

  it('returns an empty array for an unknown node', () => {
    expect(getOutgoing(adjacencyList, 'unknown-node')).toEqual([])
  })

  it('does not mutate the adjacency list', () => {
    const originalEntries = Array.from(adjacencyList.entries())

    getOutgoing(adjacencyList, 'start-1')

    expect(Array.from(adjacencyList.entries())).toEqual(originalEntries)
  })
})
