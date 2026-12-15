import { describe, expect, it } from 'vitest'

import type { WorkflowNode } from '../../../../../domain/workflow/models/workflow-node'
import type { WorkflowCanvasNode } from '../../types'
import { toDomainNode } from '../to-domain-node'

function createCanvasNode(): WorkflowCanvasNode {
  const node: WorkflowNode = {
    id: 'node-1',
    type: 'end',
    label: 'End Node',
    position: { x: 100, y: 200 },
  }

  return {
    id: node.id,
    type: node.type,
    position: { x: 300, y: 400 },
    data: { node },
  }
}

describe('toDomainNode', () => {
  it('updates the domain node position from the canvas node', () => {
    const canvasNode = createCanvasNode()

    const result = toDomainNode(canvasNode)

    expect(result.position).toEqual({ x: 300, y: 400 })
  })

  it('preserves the original domain node properties', () => {
    const canvasNode = createCanvasNode()

    const result = toDomainNode(canvasNode)

    expect(result).toEqual({
      id: 'node-1',
      type: 'end',
      label: 'End Node',
      position: { x: 300, y: 400 },
    })
  })

  it('does not mutate the original domain node', () => {
    const canvasNode = createCanvasNode()
    const originalNode = canvasNode.data.node

    toDomainNode(canvasNode)

    expect(canvasNode.data.node).toBe(originalNode)
    expect(originalNode.position).toEqual({ x: 100, y: 200 })
  })
})
