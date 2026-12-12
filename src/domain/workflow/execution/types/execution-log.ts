export type ExecutionLogEntry = {
  sequence: number
  nodeId: string
  event: 'started' | 'succeeded' | 'failed' | 'skipped'
  message: string
}
