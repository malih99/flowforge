import type { EditorSlice, WorkflowEditorSlice } from '../types'

export const createEditorSlice: WorkflowEditorSlice<EditorSlice> = (set) => ({
  selectedNodeId: null,
  selectedEdgeId: null,

  selectNode: (nodeId) => {
    set({
      selectedNodeId: nodeId,
      selectedEdgeId: null,
    })
  },

  selectEdge: (edgeId) => {
    set({
      selectedNodeId: null,
      selectedEdgeId: edgeId,
    })
  },

  clearSelection: () => {
    set({
      selectedNodeId: null,
      selectedEdgeId: null,
    })
  },
})
