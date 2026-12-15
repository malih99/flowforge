import { describe, expect, it } from 'vitest'

import type { WorkflowNode } from '../../../../../domain/workflow/models/workflow-node'
import { toCanvasNode } from '../to-canvas-node'

function createNode(): WorkflowNode {
  return {
    id: 'node-1',
    type: 'end',
    label: 'End Node',
    position: { x: 100, y: 200 },
  }
}

describe('toCanvasNode', () => {
  it('preserves the node id, type, and position', () => {
    const node = createNode()

    const result = toCanvasNode(node)

    expect(result.id).toBe(node.id)
    expect(result.type).toBe(node.type)
    expect(result.position).toEqual(node.position)
  })

  it('stores the original domain node in data', () => {
    const node = createNode()

    const result = toCanvasNode(node)

    expect(result.data.node).toBe(node)
  })

  it('does not mutate the original domain node', () => {
    const node = createNode()

    toCanvasNode(node)

    expect(node).toEqual({
      id: 'node-1',
      type: 'end',
      label: 'End Node',
      position: { x: 100, y: 200 },
    })
  })
})
