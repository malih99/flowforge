import { describe, expect, expectTypeOf, it } from 'vitest'
import type { WorkflowEdge } from '../workflow-edge'
import type { WorkflowNode } from '../workflow-node'
import type { Workflow } from '../workflow'

describe('Workflow', () => {
  it('defines the expected workflow structure', () => {
    expectTypeOf<Workflow>().toEqualTypeOf<{
      id: string
      name: string
      description: string
      nodes: WorkflowNode[]
      edges: WorkflowEdge[]
      createdAt: string
      updatedAt: string
    }>()
  })

  it('supports workflow metadata and graph elements', () => {
    const workflow: Workflow = {
      id: 'workflow-1',
      name: 'User Registration',
      description: 'A sample registration workflow',
      nodes: [
        {
          id: 'start-1',
          type: 'start',
          label: 'Start',
          position: { x: 100, y: 0 },
          config: {
            initialValues: {
              username: 'malih',
            },
          },
        },
        {
          id: 'end-1',
          type: 'end',
          label: 'End',
          position: { x: 100, y: 0 },
        },
      ],
      edges: [
        {
          id: 'edge-1',
          source: 'start-1',
          target: 'end-1',
        },
      ],
      createdAt: '2026-12-10T10:00:00.000Z',
      updatedAt: '2026-12-10T10:00:00.000Z',
    }

    expect(workflow.id).toBe('workflow-1')
    expect(workflow.nodes).toHaveLength(2)
    expect(workflow.edges).toHaveLength(1)
    expect(workflow.nodes.at(0)?.type).toBe('start')
    expect(workflow.nodes.at(1)?.type).toBe('end')
  })
})
