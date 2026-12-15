import type { WorkflowNode } from '../../../../domain/workflow/models/workflow-node'

import type { WorkflowCanvasNode } from '../types'

export function toDomainNode(canvasNode: WorkflowCanvasNode): WorkflowNode {
  return {
    ...canvasNode.data.node,
    position: canvasNode.position,
  }
}
