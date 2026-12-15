import { describe, expect, it } from 'vitest'

import type { WorkflowEdge } from '../../../../../domain/workflow/models/workflow-edge'
import { toCanvasEdge } from '../to-canvas-edge'

function createEdge(overrides: Partial<WorkflowEdge> = {}): WorkflowEdge {
  return {
    id: 'edge-1',
    source: 'node-1',
    target: 'node-2',
    ...overrides,
  }
}

describe('toCanvasEdge', () => {
  it('preserves the edge id, source, and target', () => {
    const edge = createEdge()

    const result = toCanvasEdge(edge)

    expect(result.id).toBe(edge.id)
    expect(result.source).toBe(edge.source)
    expect(result.target).toBe(edge.target)
  })

  it('stores the original domain edge in data', () => {
    const edge = createEdge()

    const result = toCanvasEdge(edge)

    expect(result.data).toBe(edge)
  })

  it('maps the true branch to the source handle', () => {
    const edge = createEdge({ branch: 'true' })

    const result = toCanvasEdge(edge)

    expect(result.sourceHandle).toBe('true')
  })

  it('maps the false branch to the source handle', () => {
    const edge = createEdge({ branch: 'false' })

    const result = toCanvasEdge(edge)

    expect(result.sourceHandle).toBe('false')
  })

  it('omits the source handle when the edge has no branch', () => {
    const edge = createEdge()

    const result = toCanvasEdge(edge)

    expect(result).not.toHaveProperty('sourceHandle')
  })
})
