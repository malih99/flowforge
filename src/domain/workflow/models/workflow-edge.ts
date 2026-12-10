import type { ConditionBranch } from '../types/condition-branch'

export type WorkflowEdge = {
  id: string
  source: string
  target: string
  branch?: ConditionBranch
}
