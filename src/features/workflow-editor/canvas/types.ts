import type { Edge, Node } from '@xyflow/react'

import type { WorkflowEdge } from '../../../domain/workflow/models/workflow-edge'
import type { WorkflowNode } from '../../../domain/workflow/models/workflow-node'
import type { ValidationError } from '../../../domain/workflow/validation/validation-error'

export type WorkflowCanvasNodeData = {
  node: WorkflowNode
  validationErrors: ValidationError[]
}

export type WorkflowCanvasNode = Node<WorkflowCanvasNodeData, WorkflowNode['type']>

export type WorkflowCanvasEdge = Edge<WorkflowEdge, string>
