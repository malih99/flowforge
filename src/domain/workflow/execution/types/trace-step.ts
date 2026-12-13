import type { ConditionBranch } from '../../types/condition-branch'
import type { WorkflowValue } from '../../types/workflow-value'
import type { ExecutionError } from './execution-error'

export type TraceStep = {
  nodeId: string
  index: number
  status: 'success' | 'failed'
  contextBefore: Record<string, WorkflowValue>
  contextAfter: Record<string, WorkflowValue>
  branchTaken?: ConditionBranch
  error?: ExecutionError
}
