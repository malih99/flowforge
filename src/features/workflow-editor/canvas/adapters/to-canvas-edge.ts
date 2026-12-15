import type { WorkflowEdge } from '../../../../domain/workflow/models/workflow-edge'

import type { WorkflowCanvasEdge } from '../types'

export function toCanvasEdge(edge: WorkflowEdge): WorkflowCanvasEdge {
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    ...(edge.branch !== undefined && {
      sourceHandle: edge.branch,
    }),
    data: edge,
  }
}
