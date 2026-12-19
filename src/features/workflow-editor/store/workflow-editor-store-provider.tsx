import { useState } from 'react'
import type { ReactNode } from 'react'

import type { Workflow } from '../../../domain/workflow/models/workflow'
import { WorkflowEditorStoreContext } from './workflow-editor-store-context'
import { createWorkflowEditorStore } from './workflow-editor-store'

type WorkflowEditorStoreProviderProps = {
  initialWorkflow: Workflow
  children: ReactNode
}

export function WorkflowEditorStoreProvider({
  initialWorkflow,
  children,
}: WorkflowEditorStoreProviderProps) {
  const [store] = useState(() => createWorkflowEditorStore(initialWorkflow))

  return (
    <WorkflowEditorStoreContext.Provider value={store}>
      {children}
    </WorkflowEditorStoreContext.Provider>
  )
}
