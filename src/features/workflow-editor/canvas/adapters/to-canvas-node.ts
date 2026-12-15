import type { WorkflowNode } from '../../../../domain/workflow/models/workflow-node'

import type { WorkflowCanvasNode } from '../types'

export function toCanvasNode(node: WorkflowNode): WorkflowCanvasNode {
  return {
    id: node.id,
    type: node.type,
    position: node.position,
    data: {
      node,
    },
  }
}
