import type { WorkflowEdge } from '../../../../domain/workflow/models/workflow-edge'

import type { WorkflowCanvasEdge } from '../types'

export function toDomainEdge(canvasEdge: WorkflowCanvasEdge): WorkflowEdge {
  const { id, source, target, sourceHandle } = canvasEdge

  const edge: WorkflowEdge = {
    id,
    source,
    target,
  }

  if (sourceHandle === 'true' || sourceHandle === 'false') {
    edge.branch = sourceHandle
  }

  return edge
}
