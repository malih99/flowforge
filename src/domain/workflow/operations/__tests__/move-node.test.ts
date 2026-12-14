import { describe, expect, it } from 'vitest'
import type { Workflow } from '../../models/workflow'
import type { WorkflowNode } from '../../models/workflow-node'
import { moveNode } from '../move-node'

function createNode(id: string): WorkflowNode {
  return {
    id,
    type: 'end',
    label: 'End Node',
    position: { x: 100, y: 200 },
  }
}

function createWorkflow(): Workflow {
  return {
    id: 'workflow-1',
    name: 'Test Workflow',
    description: 'A test workflow',
    nodes: [createNode('node-1'), createNode('node-2')],
    edges: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('moveNode', () => {
  it('updates the position of the specified node', () => {
    const workflow = createWorkflow()
    const newPosition = { x: 300, y: 400 }

    const result = moveNode(workflow, 'node-1', newPosition)

    expect(result.nodes[0]?.position).toEqual(newPosition)
  })

  it('preserves other nodes and their positions', () => {
    const workflow = createWorkflow()

    const result = moveNode(workflow, 'node-1', { x: 300, y: 400 })

    expect(result.nodes[1]).toBe(workflow.nodes[1])
    expect(result.nodes[1]?.position).toEqual({ x: 100, y: 200 })
  })

  it('returns the original workflow when the node does not exist', () => {
    const workflow = createWorkflow()

    const result = moveNode(workflow, 'unknown-node', {
      x: 300,
      y: 400,
    })

    expect(result).toBe(workflow)
  })

  it('does not mutate the original workflow', () => {
    const workflow = createWorkflow()
    const originalNodes = workflow.nodes
    const originalPosition = workflow.nodes[0]?.position

    moveNode(workflow, 'node-1', { x: 300, y: 400 })

    expect(workflow.nodes).toBe(originalNodes)
    expect(workflow.nodes[0]?.position).toBe(originalPosition)
    expect(workflow.nodes[0]?.position).toEqual({ x: 100, y: 200 })
  })

  it('preserves edges and workflow metadata', () => {
    const workflow = createWorkflow()

    const result = moveNode(workflow, 'node-1', { x: 300, y: 400 })

    expect(result.edges).toBe(workflow.edges)
    expect(result.id).toBe(workflow.id)
    expect(result.name).toBe(workflow.name)
    expect(result.description).toBe(workflow.description)
    expect(result.createdAt).toBe(workflow.createdAt)
    expect(result.updatedAt).toBe(workflow.updatedAt)
  })

  it('does not share the input position reference', () => {
    const workflow = createWorkflow()
    const newPosition = { x: 300, y: 400 }

    const result = moveNode(workflow, 'node-1', newPosition)

    expect(result.nodes[0]?.position).not.toBe(newPosition)
  })
})
