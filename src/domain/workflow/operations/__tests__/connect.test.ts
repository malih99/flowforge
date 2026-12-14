import { describe, expect, it } from 'vitest'
import type { Workflow } from '../../models/workflow'
import type { WorkflowEdge } from '../../models/workflow-edge'
import type { WorkflowNode } from '../../models/workflow-node'
import { connect } from '../connect'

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
    edges: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

describe('connect', () => {
  it('adds an edge to the workflow', () => {
    const workflow = createWorkflow()
    const edge: WorkflowEdge = {
      id: 'edge-1',
      source: 'node-1',
      target: 'node-2',
    }

    const result = connect(workflow, edge)

    expect(result.edges).toEqual([edge])
  })

  it('does not add an edge when the source node does not exist', () => {
    const workflow = createWorkflow()
    const edge: WorkflowEdge = {
      id: 'edge-1',
      source: 'unknown-node',
      target: 'node-2',
    }

    expect(connect(workflow, edge)).toBe(workflow)
  })

  it('does not add an edge when the target node does not exist', () => {
    const workflow = createWorkflow()
    const edge: WorkflowEdge = {
      id: 'edge-1',
      source: 'node-1',
      target: 'unknown-node',
    }

    expect(connect(workflow, edge)).toBe(workflow)
  })

  it('does not add an edge with a duplicate ID', () => {
    const workflow = {
      ...createWorkflow(),
      edges: [
        {
          id: 'edge-1',
          source: 'node-1',
          target: 'node-2',
        },
      ],
    }
    const duplicateEdge: WorkflowEdge = {
      id: 'edge-1',
      source: 'node-2',
      target: 'node-1',
    }

    expect(connect(workflow, duplicateEdge)).toBe(workflow)
  })

  it('does not add a duplicate connection', () => {
    const workflow = {
      ...createWorkflow(),
      edges: [
        {
          id: 'edge-1',
          source: 'node-1',
          target: 'node-2',
        },
      ],
    }
    const duplicateConnection: WorkflowEdge = {
      id: 'edge-2',
      source: 'node-1',
      target: 'node-2',
    }

    expect(connect(workflow, duplicateConnection)).toBe(workflow)
  })

  it('allows connections with different branches', () => {
    const workflow: Workflow = {
      ...createWorkflow(),
      edges: [{ id: 'edge-1', source: 'node-1', target: 'node-2', branch: 'true' }],
    }

    const edge: WorkflowEdge = {
      id: 'edge-2',
      source: 'node-1',
      target: 'node-2',
      branch: 'false',
    }

    const result = connect(workflow, edge)

    expect(result.edges).toHaveLength(2)
    expect(result.edges[1]).toEqual(edge)
  })

  it('does not mutate the original workflow', () => {
    const workflow = createWorkflow()
    const originalEdges = workflow.edges
    const edge: WorkflowEdge = {
      id: 'edge-1',
      source: 'node-1',
      target: 'node-2',
    }

    connect(workflow, edge)

    expect(workflow.edges).toBe(originalEdges)
    expect(workflow.edges).toEqual([])
  })

  it('preserves nodes and workflow metadata', () => {
    const workflow = createWorkflow()
    const edge: WorkflowEdge = {
      id: 'edge-1',
      source: 'node-1',
      target: 'node-2',
    }

    const result = connect(workflow, edge)

    expect(result.nodes).toBe(workflow.nodes)
    expect(result.id).toBe(workflow.id)
    expect(result.name).toBe(workflow.name)
    expect(result.description).toBe(workflow.description)
    expect(result.createdAt).toBe(workflow.createdAt)
    expect(result.updatedAt).toBe(workflow.updatedAt)
  })
})
