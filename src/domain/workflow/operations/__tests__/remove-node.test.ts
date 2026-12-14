import { describe, expect, it } from 'vitest'
import type { Workflow } from '../../models/workflow'
import type { WorkflowEdge } from '../../models/workflow-edge'
import type { WorkflowNode } from '../../models/workflow-node'
import { removeNode } from '../remove-node'

function createNode(id: string): WorkflowNode {
  return {
    id,
    type: 'end',
    label: 'End Node',
    position: { x: 0, y: 0 },
  }
}

function createWorkflow(): Workflow {
  const nodes = [createNode('node-1'), createNode('node-2'), createNode('node-3')]

  const edges: WorkflowEdge[] = [
    { id: 'edge-1', source: 'node-1', target: 'node-2' },
    { id: 'edge-2', source: 'node-2', target: 'node-3' },
    { id: 'edge-3', source: 'node-1', target: 'node-3' },
  ]

  return {
    id: 'workflow-1',
    name: 'Test Workflow',
    description: 'A test workflow',
    nodes,
    edges,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('removeNode', () => {
  it('removes the node with the given ID', () => {
    const workflow = createWorkflow()

    const result = removeNode(workflow, 'node-2')

    expect(result.nodes.map((node) => node.id)).toEqual(['node-1', 'node-3'])
  })

  it('removes all edges connected to the removed node', () => {
    const workflow = createWorkflow()

    const result = removeNode(workflow, 'node-2')

    expect(result.edges.map((edge) => edge.id)).toEqual(['edge-3'])
  })

  it('preserves unrelated nodes and edges', () => {
    const workflow = createWorkflow()

    const result = removeNode(workflow, 'node-2')

    expect(result.nodes[0]).toBe(workflow.nodes[0])
    expect(result.nodes[1]).toBe(workflow.nodes[2])
    expect(result.edges[0]).toBe(workflow.edges[2])
  })

  it('returns the original workflow when the node does not exist', () => {
    const workflow = createWorkflow()

    const result = removeNode(workflow, 'unknown-node')

    expect(result).toBe(workflow)
  })

  it('does not mutate the original workflow', () => {
    const workflow = createWorkflow()
    const originalNodes = workflow.nodes
    const originalEdges = workflow.edges

    removeNode(workflow, 'node-2')

    expect(workflow.nodes).toBe(originalNodes)
    expect(workflow.edges).toBe(originalEdges)
    expect(workflow.nodes).toHaveLength(3)
    expect(workflow.edges).toHaveLength(3)
  })

  it('preserves workflow metadata', () => {
    const workflow = createWorkflow()

    const result = removeNode(workflow, 'node-2')

    expect(result.id).toBe(workflow.id)
    expect(result.name).toBe(workflow.name)
    expect(result.description).toBe(workflow.description)
    expect(result.createdAt).toBe(workflow.createdAt)
    expect(result.updatedAt).toBe(workflow.updatedAt)
  })
})
