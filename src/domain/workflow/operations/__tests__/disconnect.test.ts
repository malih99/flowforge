import { describe, expect, it } from 'vitest'
import type { Workflow } from '../../models/workflow'
import type { WorkflowNode } from '../../models/workflow-node'
import { disconnect } from '../disconnect'

function createNode(id: string): WorkflowNode {
  return {
    id,
    type: 'end',
    label: 'End Node',
    position: { x: 0, y: 0 },
  }
}

function createWorkflow(): Workflow {
  return {
    id: 'workflow-1',
    name: 'Test Workflow',
    description: 'A test workflow',
    nodes: [createNode('node-1'), createNode('node-2')],
    edges: [
      { id: 'edge-1', source: 'node-1', target: 'node-2' },
      { id: 'edge-2', source: 'node-2', target: 'node-1' },
    ],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('disconnect', () => {
  it('removes the edge with the given ID', () => {
    const workflow = createWorkflow()

    const result = disconnect(workflow, 'edge-1')

    expect(result.edges.map((edge) => edge.id)).toEqual(['edge-2'])
  })

  it('preserves unrelated edges', () => {
    const workflow = createWorkflow()

    const result = disconnect(workflow, 'edge-1')

    expect(result.edges[0]).toBe(workflow.edges[1])
  })

  it('returns the original workflow when the edge does not exist', () => {
    const workflow = createWorkflow()

    const result = disconnect(workflow, 'unknown-edge')

    expect(result).toBe(workflow)
  })

  it('does not mutate the original workflow', () => {
    const workflow = createWorkflow()
    const originalEdges = workflow.edges

    disconnect(workflow, 'edge-1')

    expect(workflow.edges).toBe(originalEdges)
    expect(workflow.edges).toHaveLength(2)
  })

  it('preserves nodes and workflow metadata', () => {
    const workflow = createWorkflow()

    const result = disconnect(workflow, 'edge-1')

    expect(result.nodes).toBe(workflow.nodes)
    expect(result.id).toBe(workflow.id)
    expect(result.name).toBe(workflow.name)
    expect(result.description).toBe(workflow.description)
    expect(result.createdAt).toBe(workflow.createdAt)
    expect(result.updatedAt).toBe(workflow.updatedAt)
  })
})
