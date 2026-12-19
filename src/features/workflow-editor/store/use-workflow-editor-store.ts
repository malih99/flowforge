import { useContext } from 'react'
import { useStore } from 'zustand'

import { WorkflowEditorStoreContext } from './workflow-editor-store-context'
import type { WorkflowEditorStore } from './types'

export function useWorkflowEditorStore<T>(selector: (state: WorkflowEditorStore) => T): T {
  const store = useContext(WorkflowEditorStoreContext)

  if (!store) {
    throw new Error('useWorkflowEditorStore must be used within WorkflowEditorStoreProvider')
  }

  return useStore(store, selector)
}
