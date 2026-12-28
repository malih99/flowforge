import { beforeEach, describe, expect, it } from 'vitest'
import { createStore } from 'zustand/vanilla'

import type { WorkflowEditorStore } from '../types'
import { createWorkflowSlice } from '../slices/workflow-slice'
import { initialWorkflow } from '../../data/initial-workflow'

function createTestStore() {
  return createStore<WorkflowEditorStore>()((...args) => ({
    ...createWorkflowSlice(initialWorkflow)(...args),

    selectedNodeId: null,
    selectedEdgeId: null,

    selectNode: () => {},
    selectEdge: () => {},
    clearSelection: () => {},

    result: null,
    currentStepIndex: null,

    setResult: () => {},
    setCurrentStepIndex: () => {},
    resetSimulation: () => {},
  }))
}

describe('workflowSlice', () => {
  let store: ReturnType<typeof createTestStore>

  beforeEach(() => {
    store = createTestStore()
  })

  it('initializes with the provided workflow', () => {
    expect(store.getState().workflow).toEqual(initialWorkflow)
  })

  it('updates the label of the specified node', () => {
    store.getState().updateWorkflowNodeLabel('start-1', 'Initialize Workflow')

    const updatedNode = store.getState().workflow.nodes.find((node) => node.id === 'start-1')

    expect(updatedNode?.label).toBe('Initialize Workflow')
  })

  it('updates the workflow timestamp when renaming a node', () => {
    const previousUpdatedAt = store.getState().workflow.updatedAt

    store.getState().updateWorkflowNodeLabel('start-1', 'Initialize Workflow')

    expect(store.getState().workflow.updatedAt).not.toBe(previousUpdatedAt)
  })

  it('does not update the workflow when renaming a missing node', () => {
    const previousWorkflow = store.getState().workflow

    store.getState().updateWorkflowNodeLabel('missing-node', 'New Label')

    expect(store.getState().workflow).toBe(previousWorkflow)
  })

  it('updates a condition node configuration', () => {
    const conditionNode = {
      id: 'condition-1',
      type: 'condition' as const,
      label: 'Check counter',
      position: { x: 400, y: 180 },
      config: {
        operator: 'greater-than' as const,
        leftOperand: {
          kind: 'variable' as const,
          variableName: 'counter',
        },
        rightOperand: {
          kind: 'literal' as const,
          value: 5,
        },
      },
    }

    store.getState().addWorkflowNode(conditionNode)

    store.getState().updateWorkflowNodeConfig('condition-1', {
      operator: 'equal',
      leftOperand: {
        kind: 'variable',
        variableName: 'counter',
      },
      rightOperand: {
        kind: 'literal',
        value: 10,
      },
    })

    const updatedNode = store.getState().workflow.nodes.find((node) => node.id === 'condition-1')

    expect(updatedNode).toMatchObject({
      type: 'condition',
      config: {
        operator: 'equal',
        leftOperand: {
          kind: 'variable',
          variableName: 'counter',
        },
        rightOperand: {
          kind: 'literal',
          value: 10,
        },
      },
    })
  })

  it('updates an action node configuration', () => {
    const actionNode = {
      id: 'action-1',
      type: 'action' as const,
      label: 'Set variable',
      position: { x: 250, y: 180 },
      config: {
        operation: 'set-variable' as const,
        variableName: 'counter',
        value: 10,
      },
    }

    store.getState().addWorkflowNode(actionNode)

    store.getState().updateWorkflowNodeConfig('action-1', {
      operation: 'increment-number',
      variableName: 'counter',
      amount: 5,
    })

    const updatedNode = store.getState().workflow.nodes.find((node) => node.id === 'action-1')

    expect(updatedNode).toMatchObject({
      type: 'action',
      config: {
        operation: 'increment-number',
        variableName: 'counter',
        amount: 5,
      },
    })
  })

  it('updates a start node initial values', () => {
    store.getState().updateWorkflowNodeConfig('start-1', {
      initialValues: {
        counter: 10,
        name: 'FlowForge',
        enabled: true,
      },
    })

    const updatedNode = store.getState().workflow.nodes.find((node) => node.id === 'start-1')

    expect(updatedNode).toMatchObject({
      type: 'start',
      config: {
        initialValues: {
          counter: 10,
          name: 'FlowForge',
          enabled: true,
        },
      },
    })
  })

  it('does not update the workflow when applying an action config to a non-action node', () => {
    const previousWorkflow = store.getState().workflow

    store.getState().updateWorkflowNodeConfig('start-1', {
      operation: 'set-variable',
      variableName: 'counter',
      value: 10,
    })

    expect(store.getState().workflow).toBe(previousWorkflow)
  })

  it('does not connect nodes when the edge is invalid', () => {
    const previousWorkflow = store.getState().workflow

    store.getState().connectWorkflowNodes({
      id: 'invalid-edge',
      source: 'missing-node',
      target: 'end-1',
    })

    expect(store.getState().workflow).toBe(previousWorkflow)
  })

  it('adds a new node', () => {
    const node = {
      id: 'end-2',
      type: 'end' as const,
      label: 'Second End',
      position: { x: 600, y: 180 },
    }

    store.getState().addWorkflowNode(node)

    expect(store.getState().workflow.nodes).toContainEqual(node)
    expect(store.getState().workflow.updatedAt).not.toBe(initialWorkflow.updatedAt)
  })

  it('does not update the workflow when adding a node with a duplicate ID', () => {
    const previousWorkflow = store.getState().workflow

    store.getState().addWorkflowNode({
      id: 'start-1',
      type: 'end',
      label: 'Duplicate',
      position: { x: 600, y: 180 },
    })

    expect(store.getState().workflow).toBe(previousWorkflow)
  })

  it('removes a node and its connected edges', () => {
    store.getState().removeWorkflowNode('start-1')

    expect(store.getState().workflow.nodes).not.toContainEqual(
      expect.objectContaining({ id: 'start-1' }),
    )
    expect(store.getState().workflow.edges).toHaveLength(0)
  })

  it('does not update the workflow when removing a missing node', () => {
    const previousWorkflow = store.getState().workflow

    store.getState().removeWorkflowNode('missing-node')

    expect(store.getState().workflow).toBe(previousWorkflow)
  })

  it('moves a node to a new position', () => {
    store.getState().moveWorkflowNode('start-1', { x: 250, y: 300 })

    const node = store.getState().workflow.nodes.find((item) => item.id === 'start-1')

    expect(node?.position).toEqual({ x: 250, y: 300 })
  })

  it('connects two existing nodes', () => {
    store.getState().addWorkflowNode({
      id: 'end-2',
      type: 'end',
      label: 'Second End',
      position: { x: 600, y: 180 },
    })

    store.getState().connectWorkflowNodes({
      id: 'edge-start-end-2',
      source: 'start-1',
      target: 'end-2',
    })

    expect(store.getState().workflow.edges).toContainEqual({
      id: 'edge-start-end-2',
      source: 'start-1',
      target: 'end-2',
    })
  })

  it('disconnects an existing edge', () => {
    store.getState().disconnectWorkflowNodes('edge-start-end')

    expect(store.getState().workflow.edges).toHaveLength(0)
  })

  it('does not update the workflow when disconnecting a missing edge', () => {
    const previousWorkflow = store.getState().workflow

    store.getState().disconnectWorkflowNodes('missing-edge')

    expect(store.getState().workflow).toBe(previousWorkflow)
  })
})
