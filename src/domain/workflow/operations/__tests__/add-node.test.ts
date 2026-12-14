import { describe, expect, it } from 'vitest'
import type { Workflow } from '../../models/workflow'
import type { WorkflowNode } from '../../models/workflow-node'
import { addNode } from '../add-node'

function createWorkflow(): Workflow {
  return {
    id: 'workflow-1',
    name: 'Test Workflow',
    description: 'A test workflow',
    nodes: [],
    edges: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

function createNode(id: string): WorkflowNode {
  return {
    id,
    type: 'end',
    label: 'End Node',
    position: { x: 0, y: 0 },
  }
}

describe('addNode', () => {
  it('adds a node to the workflow', () => {
    const workflow = createWorkflow()
    const node = createNode('node-1')

    const result = addNode(workflow, node)

    expect(result.nodes).toEqual([node])
  })

  it('does not add a node with a duplicate ID', () => {
    const workflow = {
      ...createWorkflow(),
      nodes: [createNode('node-1')],
    }
    const duplicateNode = createNode('node-1')

    const result = addNode(workflow, duplicateNode)

    expect(result).toBe(workflow)
  })

  it('does not mutate the original workflow', () => {
    const workflow = createWorkflow()
    const originalNodes = workflow.nodes
    const node = createNode('node-1')

    addNode(workflow, node)

    expect(workflow.nodes).toBe(originalNodes)
    expect(workflow.nodes).toEqual([])
  })

  it('preserves workflow metadata and edges', () => {
    const workflow = createWorkflow()
    const node = createNode('node-1')

    const result = addNode(workflow, node)

    expect(result.id).toBe(workflow.id)
    expect(result.name).toBe(workflow.name)
    expect(result.description).toBe(workflow.description)
    expect(result.createdAt).toBe(workflow.createdAt)
    expect(result.updatedAt).toBe(workflow.updatedAt)
    expect(result.edges).toBe(workflow.edges)
  })
})
