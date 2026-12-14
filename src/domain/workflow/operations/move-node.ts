import type { NodePosition } from '../models/node-position'
import type { Workflow } from '../models/workflow'

export function moveNode(workflow: Workflow, nodeId: string, position: NodePosition): Workflow {
  const nodeExists = workflow.nodes.some((node) => node.id === nodeId)

  if (!nodeExists) {
    return workflow
  }

  return {
    ...workflow,
    nodes: workflow.nodes.map((node) =>
      node.id === nodeId
        ? {
            ...node,
            position: { ...position },
          }
        : node,
    ),
  }
}
