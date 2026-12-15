import { describe, expect, it } from 'vitest'

import type { WorkflowCanvasEdge } from '../../types'
import { toDomainEdge } from '../to-domain-edge'

function createCanvasEdge(overrides: Partial<WorkflowCanvasEdge> = {}): WorkflowCanvasEdge {
  return {
    id: 'edge-1',
    source: 'node-1',
    target: 'node-2',
    data: {
      id: 'edge-1',
      source: 'node-1',
      target: 'node-2',
    },
    ...overrides,
  }
}

describe('toDomainEdge', () => {
  it('preserves the edge id, source, and target', () => {
    const canvasEdge = createCanvasEdge()

    const result = toDomainEdge(canvasEdge)

    expect(result).toEqual({
      id: 'edge-1',
      source: 'node-1',
      target: 'node-2',
    })
  })

  it('maps the true source handle to the true branch', () => {
    const canvasEdge = createCanvasEdge({ sourceHandle: 'true' })

    const result = toDomainEdge(canvasEdge)

    expect(result.branch).toBe('true')
  })

  it('maps the false source handle to the false branch', () => {
    const canvasEdge = createCanvasEdge({ sourceHandle: 'false' })

    const result = toDomainEdge(canvasEdge)

    expect(result.branch).toBe('false')
  })

  it('omits the branch when the source handle is absent', () => {
    const canvasEdge = createCanvasEdge()

    const result = toDomainEdge(canvasEdge)

    expect(result).not.toHaveProperty('branch')
  })

  it('ignores unsupported source handle values', () => {
    const canvasEdge = createCanvasEdge({ sourceHandle: 'unknown' })

    const result = toDomainEdge(canvasEdge)

    expect(result).not.toHaveProperty('branch')
  })
})
