import { createStore } from 'zustand/vanilla'

import type { Workflow } from '../../../domain/workflow/models/workflow'
import type { WorkflowEditorStore } from './types'

import { createWorkflowSlice } from './slices/workflow-slice'
import { createEditorSlice } from './slices/editor-slice'
import { createSimulationSlice } from './slices/simulation-slice'

export const createWorkflowEditorStore = (initialWorkflow: Workflow) =>
  createStore<WorkflowEditorStore>()((...args) => ({
    ...createWorkflowSlice(initialWorkflow)(...args),
    ...createEditorSlice(...args),
    ...createSimulationSlice(...args),
  }))
