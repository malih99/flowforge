import { describe, expect, it } from 'vitest'
import type { Workflow } from '../../models/workflow'
import { createAdjacencyList } from '../adjacency-list'

describe('createAdjacencyList', () => {
  const workflow: Workflow = {
    id: 'workflow-1',
    name: 'Test Workflow',
    description: 'Workflow for adjacency list tests',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    nodes: [
      {
        id: 'start-1',
        type: 'start',
        label: 'Start',
        position: { x: 0, y: 0 },
        config: { initialValues: {} },
      },
      {
        id: 'action-1',
        type: 'action',
        label: 'Action',
        position: { x: 0, y: 0 },
        config: {
          operation: 'increment-number',
          variableName: 'count',
          amount: 1,
        },
      },
      {
        id: 'end-1',
        type: 'end',
        label: 'End',
        position: { x: 0, y: 0 },
      },
    ],
    edges: [
      {
        id: 'edge-1',
        source: 'start-1',
        target: 'action-1',
      },
      {
        id: 'edge-2',
        source: 'action-1',
        target: 'end-1',
      },
    ],
  }

  it('creates an entry for every node, including nodes without outgoing edges', () => {
    const adjacencyList = createAdjacencyList(workflow)

    expect(adjacencyList.size).toBe(3)
    expect(adjacencyList.has('start-1')).toBe(true)
    expect(adjacencyList.has('action-1')).toBe(true)
    expect(adjacencyList.has('end-1')).toBe(true)
    expect(adjacencyList.get('end-1')).toEqual([])
  })

  it('groups outgoing edges by their source node', () => {
    const adjacencyList = createAdjacencyList(workflow)

    expect(adjacencyList.get('start-1')).toEqual([workflow.edges[0]])
    expect(adjacencyList.get('action-1')).toEqual([workflow.edges[1]])
  })

  it('preserves the original edge order', () => {
    const adjacencyList = createAdjacencyList(workflow)

    expect(adjacencyList.get('start-1')).toEqual([workflow.edges[0]])
  })

  it('does not mutate the original workflow', () => {
    const originalWorkflow = structuredClone(workflow)

    createAdjacencyList(workflow)

    expect(workflow).toEqual(originalWorkflow)
  })
})
