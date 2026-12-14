import { describe, expect, it } from 'vitest'
import type { WorkflowEdge } from '../../models/workflow-edge'
import type { AdjacencyList } from '../adjacency-list'
import { getIncoming } from '../get-incoming'

describe('getIncoming', () => {
  const edge1: WorkflowEdge = {
    id: 'edge-1',
    source: 'start-1',
    target: 'action-1',
  }

  const edge2: WorkflowEdge = {
    id: 'edge-2',
    source: 'condition-1',
    target: 'action-1',
  }

  const edge3: WorkflowEdge = {
    id: 'edge-3',
    source: 'action-1',
    target: 'end-1',
  }

  const adjacencyList: AdjacencyList = new Map([
    ['start-1', [edge1]],
    ['condition-1', [edge2]],
    ['action-1', [edge3]],
    ['end-1', []],
  ])

  it('returns all incoming edges of a node', () => {
    expect(getIncoming(adjacencyList, 'action-1')).toEqual([edge1, edge2])
  })

  it('returns an empty array for a node without incoming edges', () => {
    expect(getIncoming(adjacencyList, 'start-1')).toEqual([])
  })

  it('returns an empty array for an unknown node', () => {
    expect(getIncoming(adjacencyList, 'unknown-node')).toEqual([])
  })

  it('does not mutate the adjacency list', () => {
    const originalEntries = Array.from(adjacencyList.entries())

    getIncoming(adjacencyList, 'action-1')

    expect(Array.from(adjacencyList.entries())).toEqual(originalEntries)
  })
})
