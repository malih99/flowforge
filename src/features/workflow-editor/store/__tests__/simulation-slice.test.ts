import { createStore } from 'zustand/vanilla'
import { describe, expect, it } from 'vitest'

import type { Workflow } from '../../../../domain/workflow/models/workflow'
import { createSimulationSlice } from '../slices/simulation-slice'

import type { WorkflowEditorStore } from '../types'

import type { ExecutionResult } from '../../../../domain/workflow/execution/types/execution-result'

const createTestStore = () =>
  createStore<WorkflowEditorStore>()((...args) => ({
    ...createSimulationSlice(...args),

    workflow: {} as Workflow,
    addWorkflowNode: () => {},
    removeWorkflowNode: () => {},
    moveWorkflowNode: () => {},
    connectWorkflowNodes: () => {},
    disconnectWorkflowNodes: () => {},
    updateWorkflowNodeConfig: () => {},
    updateWorkflowNodeLabel: () => {},

    selectedNodeId: null,
    selectedEdgeId: null,
    selectNode: () => {},
    selectEdge: () => {},
    clearSelection: () => {},
  }))

const successResult: ExecutionResult = {
  status: 'success',
  variables: {},
  nodeStatuses: {},
  logs: [],
  trace: [
    {
      nodeId: 'start-1',
      index: 0,
      status: 'success',
      contextBefore: {},
      contextAfter: {},
    },
    {
      nodeId: 'end-1',
      index: 1,
      status: 'success',
      contextBefore: {},
      contextAfter: {},
    },
  ],
  validationErrors: [],
}

describe('simulation slice', () => {
  it('initializes with an empty simulation state', () => {
    const store = createTestStore()

    expect(store.getState().result).toBeNull()
    expect(store.getState().currentStepIndex).toBeNull()
  })

  it('stores a simulation result and resets the current step index', () => {
    const store = createTestStore()

    store.getState().setCurrentStepIndex(0)
    store.getState().setResult(successResult)

    expect(store.getState().result).toEqual(successResult)
    expect(store.getState().currentStepIndex).toBeNull()
  })

  it('updates the current step index when it is valid', () => {
    const store = createTestStore()

    store.getState().setResult(successResult)
    store.getState().setCurrentStepIndex(1)

    expect(store.getState().currentStepIndex).toBe(1)
  })

  it.each([-1, 2, 0.5])('rejects an invalid current step index: %s', (index) => {
    const store = createTestStore()

    store.getState().setResult(successResult)
    store.getState().setCurrentStepIndex(index)

    expect(store.getState().currentStepIndex).toBeNull()
  })

  it('does not set the current step when no result exists', () => {
    const store = createTestStore()

    store.getState().setCurrentStepIndex(0)

    expect(store.getState().currentStepIndex).toBeNull()
  })

  it('resets the simulation result and current step index', () => {
    const store = createTestStore()

    store.getState().setResult(successResult)
    store.getState().setCurrentStepIndex(1)
    store.getState().resetSimulation()

    expect(store.getState().result).toBeNull()
    expect(store.getState().currentStepIndex).toBeNull()
  })
})
