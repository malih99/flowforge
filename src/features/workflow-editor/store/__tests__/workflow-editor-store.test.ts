import { describe, expect, it } from 'vitest'

import { initialWorkflow } from '../../data/initial-workflow'
import { createWorkflowEditorStore } from '../workflow-editor-store'

describe('workflow editor store', () => {
  it('initializes all slices with their expected state', () => {
    const store = createWorkflowEditorStore(initialWorkflow)
    const state = store.getState()

    expect(state.workflow).toBe(initialWorkflow)
    expect(state.selectedNodeId).toBeNull()
    expect(state.selectedEdgeId).toBeNull()
    expect(state.result).toBeNull()
    expect(state.currentStepIndex).toBeNull()
  })

  it('keeps separate store instances independent', () => {
    const firstStore = createWorkflowEditorStore(initialWorkflow)
    const secondStore = createWorkflowEditorStore(initialWorkflow)

    firstStore.getState().selectNode('start-1')

    expect(firstStore.getState().selectedNodeId).toBe('start-1')
    expect(secondStore.getState().selectedNodeId).toBeNull()
  })

  it('keeps workflow changes isolated between store instances', () => {
    const firstStore = createWorkflowEditorStore(initialWorkflow)
    const secondStore = createWorkflowEditorStore(initialWorkflow)

    firstStore.getState().moveWorkflowNode('start-1', { x: 300, y: 400 })

    expect(
      firstStore.getState().workflow.nodes.find((node) => node.id === 'start-1')?.position,
    ).toEqual({ x: 300, y: 400 })

    expect(
      secondStore.getState().workflow.nodes.find((node) => node.id === 'start-1')?.position,
    ).toEqual({ x: 100, y: 180 })
  })

  it('keeps editor and simulation state unchanged when workflow changes', () => {
    const store = createWorkflowEditorStore(initialWorkflow)

    store.getState().selectNode('start-1')
    store.getState().setResult({
      status: 'success',
      variables: {},
      nodeStatuses: {},
      logs: [],
      trace: [],
      validationErrors: [],
    })

    const previousResult = store.getState().result

    store.getState().moveWorkflowNode('start-1', { x: 300, y: 400 })

    const state = store.getState()

    expect(state.selectedNodeId).toBe('start-1')
    expect(state.selectedEdgeId).toBeNull()
    expect(state.result).toBe(previousResult)
    expect(state.currentStepIndex).toBeNull()
    expect(state.workflow.nodes.find((node) => node.id === 'start-1')?.position).toEqual({
      x: 300,
      y: 400,
    })
  })
})
