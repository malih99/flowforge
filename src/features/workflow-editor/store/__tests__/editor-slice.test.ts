import { beforeEach, describe, expect, it } from 'vitest'
import { createStore } from 'zustand/vanilla'

import type { WorkflowEditorStore } from '../types'
import { createEditorSlice } from '../slices/editor-slice'
import { initialWorkflow } from '../../data/initial-workflow'

function createTestStore() {
  return createStore<WorkflowEditorStore>()((...args) => ({
    workflow: initialWorkflow,
    addWorkflowNode: () => {},
    removeWorkflowNode: () => {},
    moveWorkflowNode: () => {},
    connectWorkflowNodes: () => {},
    disconnectWorkflowNodes: () => {},
    updateWorkflowNodeConfig: () => {},
    updateWorkflowNodeLabel: () => {},

    ...createEditorSlice(...args),

    result: null,
    currentStepIndex: null,
    setResult: () => {},
    setCurrentStepIndex: () => {},
    resetSimulation: () => {},
  }))
}

describe('editorSlice', () => {
  let store: ReturnType<typeof createTestStore>

  beforeEach(() => {
    store = createTestStore()
  })

  it('initializes without any selection', () => {
    expect(store.getState().selectedNodeId).toBeNull()
    expect(store.getState().selectedEdgeId).toBeNull()
  })

  it('selects a node and clears the selected edge', () => {
    store.getState().selectEdge('edge-start-end')

    store.getState().selectNode('start-1')

    expect(store.getState().selectedNodeId).toBe('start-1')
    expect(store.getState().selectedEdgeId).toBeNull()
  })

  it('selects an edge and clears the selected node', () => {
    store.getState().selectNode('start-1')

    store.getState().selectEdge('edge-start-end')

    expect(store.getState().selectedNodeId).toBeNull()
    expect(store.getState().selectedEdgeId).toBe('edge-start-end')
  })

  it('clears both selections', () => {
    store.getState().selectNode('start-1')
    store.getState().clearSelection()

    expect(store.getState().selectedNodeId).toBeNull()
    expect(store.getState().selectedEdgeId).toBeNull()
  })

  it('clears the selection when selecting null', () => {
    store.getState().selectNode('start-1')
    store.getState().selectNode(null)

    expect(store.getState().selectedNodeId).toBeNull()
    expect(store.getState().selectedEdgeId).toBeNull()
  })
})
