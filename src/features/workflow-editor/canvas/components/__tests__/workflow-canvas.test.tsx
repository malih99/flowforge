import { render, screen } from '@testing-library/react'
import { ReactFlow } from '@xyflow/react'
import type { Edge, Node } from '@xyflow/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { WorkflowCanvasEdge, WorkflowCanvasNode } from '../../types'

import { WorkflowCanvas } from '../workflow-canvas'

vi.mock('@xyflow/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@xyflow/react')>()

  return {
    ...actual,
    ReactFlow: vi.fn(() => <div data-testid="react-flow" />),
  }
})

type ReactFlowProps = {
  nodes: Node[]
  edges: Edge[]
  onNodesChange: (changes: never) => void
  onEdgesChange: (changes: never) => void
  nodeTypes: Record<string, unknown>
  onConnect: (connection: never) => void
  fitView?: boolean
}

function getReactFlowProps(): ReactFlowProps {
  const lastCall = vi.mocked(ReactFlow).mock.lastCall

  if (!lastCall) {
    throw new Error('ReactFlow was not rendered')
  }

  return lastCall[0] as ReactFlowProps
}

describe('WorkflowCanvas', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('passes nodes and edges to ReactFlow', () => {
    const nodes: WorkflowCanvasNode[] = [
      {
        id: 'start-1',
        type: 'start',
        position: { x: 100, y: 120 },
        data: {
          node: {
            id: 'start-1',
            type: 'start',
            label: 'Start',
            position: { x: 100, y: 120 },
            config: { initialValues: {} },
          },
        },
      },
    ]

    const edges: WorkflowCanvasEdge[] = [
      {
        id: 'edge-1',
        source: 'start-1',
        target: 'action-1',
        data: {
          id: 'edge-1',
          source: 'start-1',
          target: 'action-1',
        },
      },
    ]

    render(
      <WorkflowCanvas
        nodes={nodes}
        edges={edges}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
      />,
    )

    const props = getReactFlowProps()

    expect(props.nodes).toBe(nodes)
    expect(props.edges).toBe(edges)
    expect(Object.keys(props.nodeTypes)).toEqual(['start', 'action', 'condition', 'end'])
    expect(props.fitView).toBe(true)
    expect(screen.getByTestId('react-flow')).toBeInTheDocument()
  })

  it('forwards node position changes to the parent', () => {
    const onNodePositionChange = vi.fn()

    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodePositionChange={onNodePositionChange}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
      />,
    )

    const props = getReactFlowProps()

    props.onNodesChange({
      getByType: (type: string) =>
        type === 'position' ? [{ id: 'node-1', position: { x: 200, y: 300 } }] : [],
    } as never)

    expect(onNodePositionChange).toHaveBeenCalledWith('node-1', {
      x: 200,
      y: 300,
    })
  })

  it('forwards node selection changes to the parent', () => {
    const onNodeSelectionChange = vi.fn()

    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={onNodeSelectionChange}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
      />,
    )

    getReactFlowProps().onNodesChange({
      getByType: (type: string) => (type === 'select' ? [{ id: 'node-1', selected: true }] : []),
    } as never)

    expect(onNodeSelectionChange).toHaveBeenCalledWith('node-1', true)
  })

  it('forwards edge selection changes to the parent', () => {
    const onEdgeSelectionChange = vi.fn()

    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={onEdgeSelectionChange}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
      />,
    )

    getReactFlowProps().onEdgesChange({
      getByType: (type: string) => (type === 'select' ? [{ id: 'edge-1', selected: true }] : []),
    } as never)

    expect(onEdgeSelectionChange).toHaveBeenCalledWith('edge-1', true)
  })

  it('forwards node and edge deletion requests to the parent', () => {
    const onNodeDelete = vi.fn()
    const onEdgeDelete = vi.fn()

    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={onNodeDelete}
        onEdgeDelete={onEdgeDelete}
      />,
    )

    const props = getReactFlowProps()

    props.onNodesChange({
      getByType: (type: string) => (type === 'remove' ? [{ id: 'node-1' }] : []),
    } as never)

    props.onEdgesChange({
      getByType: (type: string) => (type === 'remove' ? [{ id: 'edge-1' }] : []),
    } as never)

    expect(onNodeDelete).toHaveBeenCalledWith('node-1')
    expect(onEdgeDelete).toHaveBeenCalledWith('edge-1')
  })

  it('forwards new connections to the parent', () => {
    const onConnect = vi.fn()

    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={onConnect}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
      />,
    )

    const connection = {
      source: 'node-1',
      target: 'node-2',
      sourceHandle: 'true',
      targetHandle: null,
    }

    getReactFlowProps().onConnect(connection as never)

    expect(onConnect).toHaveBeenCalledWith(connection)
  })

  it('does not forward a position change without a position', () => {
    const onNodePositionChange = vi.fn()

    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodePositionChange={onNodePositionChange}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
      />,
    )

    getReactFlowProps().onNodesChange({
      getByType: (type: string) => (type === 'position' ? [{ id: 'node-1' }] : []),
    } as never)

    expect(onNodePositionChange).not.toHaveBeenCalled()
  })
})
