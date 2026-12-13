import type { WorkflowValue } from '../../types/workflow-value'
import type { ValidationError } from '../../validation/validation-error'
import type { ExecutionError } from './execution-error'
import type { ExecutionLogEntry } from './execution-log'
import type { ExecutionStatus } from './execution-status'
import type { TraceStep } from './trace-step'

type ExecutionResultBase = {
  variables: Record<string, WorkflowValue>
  nodeStatuses: Record<string, ExecutionStatus>
  logs: ExecutionLogEntry[]
  trace: TraceStep[]
}

export type ExecutionResult =
  | (ExecutionResultBase & {
      status: 'invalid'
      validationErrors: ValidationError[]
    })
  | (ExecutionResultBase & {
      status: 'success'
      validationErrors: []
    })
  | (ExecutionResultBase & {
      status: 'failed'
      validationErrors: []
      error: ExecutionError
    })
