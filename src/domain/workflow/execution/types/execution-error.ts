export type ExecutionErrorCode =
  | 'UNDEFINED_VARIABLE'
  | 'INVALID_VARIABLE_TYPE'
  | 'INVALID_OPERAND_TYPE'
  | 'INVALID_OPERATION_RESULT'
  | 'INVALID_EXECUTION_PATH'
  | 'MAX_STEPS_EXCEEDED'

export type ExecutionError = {
  code: ExecutionErrorCode
  message: string
  nodeId: string
}
