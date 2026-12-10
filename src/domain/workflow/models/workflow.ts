import type { WorkflowEdge } from './workflow-edge'
import type { WorkflowNode } from './workflow-node'

export type Workflow = {
  id: string
  name: string
  description: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  createdAt: string
  updatedAt: string
}
