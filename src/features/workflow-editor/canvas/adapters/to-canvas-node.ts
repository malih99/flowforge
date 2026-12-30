import type { ValidationError } from '../../../../domain/workflow/validation/validation-error'
import type { WorkflowNode } from '../../../../domain/workflow/models/workflow-node'

import type { WorkflowCanvasNode } from '../types'

export function toCanvasNode(
  node: WorkflowNode,
  validationErrors: ValidationError[] = [],
): WorkflowCanvasNode {
  return {
    id: node.id,
    type: node.type,
    position: node.position,
    data: {
      node,
      validationErrors,
    },
  }
}
