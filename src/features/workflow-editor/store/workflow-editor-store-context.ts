import { createContext } from 'react'
import type { StoreApi } from 'zustand'

import type { WorkflowEditorStore } from './types'

export const WorkflowEditorStoreContext = createContext<StoreApi<WorkflowEditorStore> | null>(null)
