import { expect, it } from 'vitest'
import type { ConditionConfig } from '../../models/condition-config'
import type { Workflow } from '../../models/workflow'
import type { WorkflowNode } from '../../models/workflow-node'
import { updateNodeConfig } from '../update-node-config'

function createActionNode(id: string): WorkflowNode {
  return {
    id,
    type: 'action',
    label: 'Increment Counter',
    position: { x: 0, y: 0 },
    config: {
      operation: 'increment-number',
      variableName: 'count',
      amount: 1,
    },
  }
}

function createConditionNode(id: string): WorkflowNode {
  return {
    id,
    type: 'condition',
    label: 'Check Counter',
    position: { x: 0, y: 0 },
    config: {
      operator: 'greater-than',
      leftOperand: { kind: 'variable', variableName: 'count' },
      rightOperand: { kind: 'literal', value: 10 },
    },
  }
}

function createStartNode(id: string): WorkflowNode {
  return {
    id,
    type: 'start',
    label: 'Start',
    position: { x: 0, y: 0 },
    config: {
      initialValues: {
        count: 1,
        name: 'FlowForge',
        enabled: true,
      },
    },
  }
}

function createWorkflow(nodes: WorkflowNode[] = [createActionNode('node-1')]): Workflow {
  return {
    id: 'workflow-1',
    name: 'Test Workflow',
    description: 'A test workflow',
    nodes,
    edges: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }
}

it('updates the config of the specified node', () => {
  const workflow = createWorkflow()
  const newConfig = {
    operation: 'increment-number' as const,
    variableName: 'count',
    amount: 5,
  }

  const result = updateNodeConfig(workflow, 'node-1', newConfig)
  const updatedNode = result.nodes[0]

  expect(updatedNode?.type).toBe('action')

  if (updatedNode?.type !== 'action') {
    throw new Error('Expected an action node')
  }

  expect(updatedNode.config).toEqual(newConfig)
})

it('preserves other node properties', () => {
  const workflow = createWorkflow()

  const result = updateNodeConfig(workflow, 'node-1', {
    operation: 'increment-number',
    variableName: 'count',
    amount: 5,
  })

  expect(result.nodes[0]?.id).toBe('node-1')
  expect(result.nodes[0]?.type).toBe('action')
  expect(result.nodes[0]?.label).toBe('Increment Counter')
})

it('returns the original workflow when the node does not exist', () => {
  const workflow = createWorkflow()

  const result = updateNodeConfig(workflow, 'unknown-node', {
    operation: 'increment-number',
    variableName: 'count',
    amount: 5,
  })

  expect(result).toBe(workflow)
})

it('does not mutate the original workflow', () => {
  const workflow = createWorkflow()
  const originalNode = workflow.nodes[0]

  if (originalNode?.type !== 'action') {
    throw new Error('Expected an action node')
  }

  const originalConfig = originalNode.config

  updateNodeConfig(workflow, 'node-1', {
    operation: 'increment-number',
    variableName: 'count',
    amount: 5,
  })

  const unchangedNode = workflow.nodes[0]

  if (unchangedNode?.type !== 'action') {
    throw new Error('Expected an action node')
  }

  expect(unchangedNode.config).toBe(originalConfig)
  expect(unchangedNode.config).toEqual({
    operation: 'increment-number',
    variableName: 'count',
    amount: 1,
  })
})

it('preserves edges and workflow metadata', () => {
  const workflow = createWorkflow()

  const result = updateNodeConfig(workflow, 'node-1', {
    operation: 'increment-number',
    variableName: 'count',
    amount: 5,
  })

  expect(result.edges).toBe(workflow.edges)
  expect(result.id).toBe(workflow.id)
  expect(result.name).toBe(workflow.name)
  expect(result.description).toBe(workflow.description)
  expect(result.createdAt).toBe(workflow.createdAt)
  expect(result.updatedAt).toBe(workflow.updatedAt)
})

it('updates the config of a condition node', () => {
  const workflow = createWorkflow([createConditionNode('condition-1')])

  const newConfig: ConditionConfig = {
    operator: 'equal',
    leftOperand: { kind: 'variable', variableName: 'count' },
    rightOperand: { kind: 'literal', value: 10 },
  }

  const result = updateNodeConfig(workflow, 'condition-1', newConfig)
  const updatedNode = result.nodes[0]

  expect(updatedNode?.type).toBe('condition')

  if (updatedNode?.type !== 'condition') {
    throw new Error('Expected a condition node')
  }

  expect(updatedNode.config).toEqual(newConfig)
})

it('does not update a node when the config type does not match', () => {
  const workflow = createWorkflow()

  const result = updateNodeConfig(workflow, 'node-1', {
    operator: 'equal',
    leftOperand: { kind: 'variable', variableName: 'count' },
    rightOperand: { kind: 'literal', value: 10 },
  })

  expect(result).toBe(workflow)
})

it('updates the initial values of a start node', () => {
  const workflow = createWorkflow([createStartNode('start-1')])

  const newConfig = {
    initialValues: {
      count: 10,
      name: 'Updated FlowForge',
      enabled: false,
    },
  }

  const result = updateNodeConfig(workflow, 'start-1', newConfig)
  const updatedNode = result.nodes[0]

  expect(updatedNode?.type).toBe('start')

  if (updatedNode?.type !== 'start') {
    throw new Error('Expected a start node')
  }

  expect(updatedNode.config).toEqual(newConfig)
})

it('does not update a start node with an incompatible config', () => {
  const workflow = createWorkflow([createStartNode('start-1')])

  const result = updateNodeConfig(workflow, 'start-1', {
    operation: 'set-variable',
    variableName: 'count',
    value: 10,
  })

  expect(result).toBe(workflow)
})
