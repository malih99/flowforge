import type { Workflow } from '../../../../domain/workflow/models/workflow'
import type { WorkflowNode } from '../../../../domain/workflow/models/workflow-node'
import type { WorkflowEdge } from '../../../../domain/workflow/models/workflow-edge'
import type { NodePosition } from '../../../../domain/workflow/models/node-position'
import type { ActionConfig } from '../../../../domain/workflow/models/action-config'
import type { ConditionConfig } from '../../../../domain/workflow/models/condition-config'

import { addNode } from '../../../../domain/workflow/operations/add-node'
import { removeNode } from '../../../../domain/workflow/operations/remove-node'
import { moveNode } from '../../../../domain/workflow/operations/move-node'
import { connect } from '../../../../domain/workflow/operations/connect'
import { disconnect } from '../../../../domain/workflow/operations/disconnect'
import { updateNodeConfig } from '../../../../domain/workflow/operations/update-node-config'

import type { WorkflowEditorSlice, WorkflowSlice } from '../types'

export const createWorkflowSlice =
  (initialWorkflow: Workflow): WorkflowEditorSlice<WorkflowSlice> =>
  (set) => ({
    workflow: initialWorkflow,

    addWorkflowNode: (node: WorkflowNode) => {
      set((state) => {
        const updated = addNode(state.workflow, node)

        if (updated === state.workflow) return state

        return {
          workflow: {
            ...updated,
            updatedAt: new Date().toISOString(),
          },
        }
      })
    },

    removeWorkflowNode: (nodeId: string) => {
      set((state) => {
        const updated = removeNode(state.workflow, nodeId)

        if (updated === state.workflow) return state

        return {
          workflow: {
            ...updated,
            updatedAt: new Date().toISOString(),
          },
        }
      })
    },

    moveWorkflowNode: (nodeId: string, position: NodePosition) => {
      set((state) => {
        const updated = moveNode(state.workflow, nodeId, position)

        if (updated === state.workflow) return state

        return {
          workflow: {
            ...updated,
            updatedAt: new Date().toISOString(),
          },
        }
      })
    },

    connectWorkflowNodes: (edge: WorkflowEdge) => {
      set((state) => {
        const updated = connect(state.workflow, edge)

        if (updated === state.workflow) return state

        return {
          workflow: {
            ...updated,
            updatedAt: new Date().toISOString(),
          },
        }
      })
    },

    disconnectWorkflowNodes: (edgeId: string) => {
      set((state) => {
        const updated = disconnect(state.workflow, edgeId)

        if (updated === state.workflow) return state

        return {
          workflow: {
            ...updated,
            updatedAt: new Date().toISOString(),
          },
        }
      })
    },

    updateWorkflowNodeConfig: (nodeId: string, config: ActionConfig | ConditionConfig) => {
      set((state) => {
        const updated = updateNodeConfig(state.workflow, nodeId, config)

        if (updated === state.workflow) return state

        return {
          workflow: {
            ...updated,
            updatedAt: new Date().toISOString(),
          },
        }
      })
    },
  })
