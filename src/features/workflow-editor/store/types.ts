import type { StateCreator } from 'zustand'

import type { ActionConfig } from '../../../domain/workflow/models/action-config'
import type { ConditionConfig } from '../../../domain/workflow/models/condition-config'
import type { NodePosition } from '../../../domain/workflow/models/node-position'
import type { Workflow } from '../../../domain/workflow/models/workflow'
import type { WorkflowEdge } from '../../../domain/workflow/models/workflow-edge'
import type { StartNode, WorkflowNode } from '../../../domain/workflow/models/workflow-node'
import type { ExecutionResult } from '../../../domain/workflow/execution/types/execution-result'

export type WorkflowNodeConfig = StartNode['config'] | ActionConfig | ConditionConfig

export type WorkflowSlice = {
  workflow: Workflow

  addWorkflowNode: (node: WorkflowNode) => void
  removeWorkflowNode: (nodeId: string) => void
  moveWorkflowNode: (nodeId: string, position: NodePosition) => void
  connectWorkflowNodes: (edge: WorkflowEdge) => void
  disconnectWorkflowNodes: (edgeId: string) => void
  updateWorkflowNodeConfig: (nodeId: string, config: WorkflowNodeConfig) => void
  updateWorkflowNodeLabel: (nodeId: string, label: string) => void
}

export type EditorSlice = {
  selectedNodeId: string | null
  selectedEdgeId: string | null

  selectNode: (nodeId: string | null) => void
  selectEdge: (edgeId: string | null) => void
  clearSelection: () => void
}

export type SimulationSlice = {
  result: ExecutionResult | null
  currentStepIndex: number | null

  setResult: (result: ExecutionResult | null) => void
  setCurrentStepIndex: (index: number | null) => void
  resetSimulation: () => void
}

export type WorkflowEditorStore = WorkflowSlice & EditorSlice & SimulationSlice

export type WorkflowEditorSlice<TSlice> = StateCreator<WorkflowEditorStore, [], [], TSlice>
