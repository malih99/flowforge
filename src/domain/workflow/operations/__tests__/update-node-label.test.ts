import { expect, it } from 'vitest'
import type { Workflow } from '../../models/workflow'
import type { WorkflowNode } from '../../models/workflow-node'
import { updateNodeLabel } from '../update-node-label'

function createWorkflow(): Workflow {
  const node: WorkflowNode = {
    id: 'node-1',
    type: 'action',
    label: 'Increment Counter',
    position: { x: 100, y: 200 },
    config: {
      operation: 'increment-number',
      variableName: 'count',
      amount: 1,
    },
  }

  return {
    id: 'workflow-1',
    name: 'Test Workflow',
    description: 'A test workflow',
    nodes: [node],
    edges: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

it('updates the label of the specified node', () => {
  const workflow = createWorkflow()

  const result = updateNodeLabel(workflow, 'node-1', 'Add Points')

  expect(result.nodes[0]?.label).toBe('Add Points')
})

it('preserves other node properties', () => {
  const workflow = createWorkflow()

  const result = updateNodeLabel(workflow, 'node-1', 'Add Points')

  expect(result.nodes[0]).toEqual({
    ...workflow.nodes[0],
    label: 'Add Points',
  })
})

it('returns the original workflow when the node does not exist', () => {
  const workflow = createWorkflow()

  const result = updateNodeLabel(workflow, 'unknown-node', 'New Label')

  expect(result).toBe(workflow)
})

it('does not mutate the original workflow', () => {
  const workflow = createWorkflow()

  updateNodeLabel(workflow, 'node-1', 'Add Points')

  expect(workflow.nodes[0]?.label).toBe('Increment Counter')
})

it('preserves edges and workflow metadata', () => {
  const workflow = createWorkflow()

  const result = updateNodeLabel(workflow, 'node-1', 'Add Points')

  expect(result.edges).toBe(workflow.edges)
  expect(result.id).toBe(workflow.id)
  expect(result.name).toBe(workflow.name)
  expect(result.description).toBe(workflow.description)
  expect(result.createdAt).toBe(workflow.createdAt)
  expect(result.updatedAt).toBe(workflow.updatedAt)
})
