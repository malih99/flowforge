import type { Edge, Node } from '@xyflow/react'

import type { WorkflowEdge } from '../../../domain/workflow/models/workflow-edge'
import type { WorkflowNode } from '../../../domain/workflow/models/workflow-node'

export type WorkflowCanvasNodeData = {
  node: WorkflowNode
}

export type WorkflowCanvasNode = Node<WorkflowCanvasNodeData, WorkflowNode['type']>

export type WorkflowCanvasEdge = Edge<WorkflowEdge, string>
