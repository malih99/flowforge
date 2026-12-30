import { render, screen } from '@testing-library/react'
import { ReactFlow } from '@xyflow/react'
import type { Connection, Edge, Node } from '@xyflow/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { WorkflowCanvasEdge, WorkflowCanvasNode } from '../../types'

import { WorkflowCanvas } from '../workflow-canvas'

const { fitView } = vi.hoisted(() => ({
  fitView: vi.fn(),
}))

vi.mock('@xyflow/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@xyflow/react')>()

  return {
    ...actual,
    ReactFlow: vi.fn(() => <div data-testid="react-flow" />),
    ReactFlowProvider: ({ children }: { children: React.ReactNode }) => children,
    useReactFlow: () => ({
      screenToFlowPosition: vi.fn(({ x, y }: { x: number; y: number }) => ({
        x: x - 10,
        y: y - 20,
      })),
      fitView,
    }),
  }
})

type ReactFlowProps = {
  nodes: Node[]
  edges: Edge[]
  onNodesChange: (changes: never) => void
  onEdgesChange: (changes: never) => void
  nodeTypes: Record<string, unknown>
  onConnect: (connection: never) => void
  isValidConnection: (connection: Connection) => boolean
  fitView?: boolean
  onDragOver?: React.DragEventHandler<HTMLDivElement>
  onDrop?: React.DragEventHandler<HTMLDivElement>
}

function createNode(
  id: string,
  type: 'start' | 'action' | 'condition' | 'end',
): WorkflowCanvasNode {
  const position = { x: 0, y: 0 }

  if (type === 'start') {
    return {
      id,
      type,
      position,
      data: {
        node: {
          id,
          type,
          label: 'Start',
          position,
          config: { initialValues: {} },
        },
        validationErrors: [],
      },
    }
  }

  if (type === 'action') {
    return {
      id,
      type,
      position,
      data: {
        node: {
          id,
          type,
          label: 'Action',
          position,
          config: {
            operation: 'increment-number',
            variableName: 'counter',
            amount: 1,
          },
        },
        validationErrors: [],
      },
    }
  }

  if (type === 'condition') {
    return {
      id,
      type,
      position,
      data: {
        node: {
          id,
          type,
          label: 'Condition',
          position,
          config: {
            operator: 'equal',
            leftOperand: { kind: 'literal', value: 1 },
            rightOperand: { kind: 'literal', value: 1 },
          },
        },
        validationErrors: [],
      },
    }
  }

  return {
    id,
    type,
    position,
    data: {
      node: {
        id,
        type,
        label: 'End',
        position,
      },
      validationErrors: [],
    },
  }
}

function createEdge(source: string, target: string, sourceHandle?: string): WorkflowCanvasEdge {
  return {
    id: `${source}-${sourceHandle ?? 'default'}-${target}`,
    source,
    target,
    ...(sourceHandle !== undefined && { sourceHandle }),
    data: {
      id: `${source}-${sourceHandle ?? 'default'}-${target}`,
      source,
      target,
      ...(sourceHandle === 'true' || sourceHandle === 'false' ? { branch: sourceHandle } : {}),
    },
  }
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

  it('focuses the requested node', () => {
    render(
      <WorkflowCanvas
        nodes={[createNode('action-1', 'action')]}
        edges={[]}
        focusTarget={{ type: 'node', id: 'action-1' }}
        onNodeDrop={vi.fn()}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
      />,
    )

    expect(fitView).toHaveBeenCalledWith({
      nodes: [{ id: 'action-1' }],
      padding: 0.5,
      duration: 300,
      maxZoom: 1.5,
    })
  })

  it('prevents the default behavior when dragging over the canvas', () => {
    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodeDrop={vi.fn()}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
      />,
    )

    const preventDefault = vi.fn()

    getReactFlowProps().onDragOver?.({
      preventDefault,
      dataTransfer: { dropEffect: '' },
    } as never)

    expect(preventDefault).toHaveBeenCalledOnce()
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
          validationErrors: [],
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
        onNodeDrop={vi.fn()}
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
        onNodeDrop={vi.fn()}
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
        onNodeDrop={vi.fn()}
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
        onNodeDrop={vi.fn()}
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
        onNodeDrop={vi.fn()}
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
        onNodeDrop={vi.fn()}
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

  it('allows a Start or Action node to have only one outgoing connection', () => {
    const startNode = createNode('start-1', 'start')
    const actionNode = createNode('action-1', 'action')
    const targetNode = createNode('end-1', 'end')

    const renderCanvas = (nodes: WorkflowCanvasNode[], edges: WorkflowCanvasEdge[]) => {
      render(
        <WorkflowCanvas
          nodes={nodes}
          edges={edges}
          onNodeDrop={vi.fn()}
          onNodePositionChange={vi.fn()}
          onNodeSelectionChange={vi.fn()}
          onEdgeSelectionChange={vi.fn()}
          onConnect={vi.fn()}
          onNodeDelete={vi.fn()}
          onEdgeDelete={vi.fn()}
        />,
      )

      return getReactFlowProps().isValidConnection
    }

    const validateEmptyStart = renderCanvas([startNode, targetNode], [])
    expect(
      validateEmptyStart({
        source: 'start-1',
        target: 'end-1',
        sourceHandle: null,
        targetHandle: null,
      }),
    ).toBe(true)

    const validateConnectedStart = renderCanvas(
      [startNode, actionNode, targetNode],
      [createEdge('start-1', 'action-1')],
    )
    expect(
      validateConnectedStart({
        source: 'start-1',
        target: 'end-1',
        sourceHandle: null,
        targetHandle: null,
      }),
    ).toBe(false)

    const validateConnectedAction = renderCanvas(
      [actionNode, targetNode],
      [createEdge('action-1', 'end-1')],
    )
    expect(
      validateConnectedAction({
        source: 'action-1',
        target: 'end-1',
        sourceHandle: null,
        targetHandle: null,
      }),
    ).toBe(false)
  })

  it('forwards a dropped node type and converted position to the parent', () => {
    const onNodeDrop = vi.fn()

    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
        onNodeDrop={onNodeDrop}
      />,
    )

    const preventDefault = vi.fn()

    getReactFlowProps().onDrop?.({
      preventDefault,
      dataTransfer: {
        getData: vi.fn().mockReturnValue('action'),
      },
      clientX: 100,
      clientY: 200,
    } as never)

    expect(preventDefault).toHaveBeenCalledOnce()
    expect(onNodeDrop).toHaveBeenCalledWith('action', {
      x: 90,
      y: 180,
    })
  })

  it('rejects self-connections, missing nodes, connections into Start, and connections from End', () => {
    const startNode = createNode('start-1', 'start')
    const actionNode = createNode('action-1', 'action')
    const endNode = createNode('end-1', 'end')

    render(
      <WorkflowCanvas
        nodes={[startNode, actionNode, endNode]}
        edges={[]}
        onNodeDrop={vi.fn()}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
      />,
    )

    const validate = getReactFlowProps().isValidConnection

    expect(
      validate({
        source: 'action-1',
        target: 'action-1',
        sourceHandle: null,
        targetHandle: null,
      }),
    ).toBe(false)

    expect(
      validate({
        source: 'missing',
        target: 'action-1',
        sourceHandle: null,
        targetHandle: null,
      }),
    ).toBe(false)

    expect(
      validate({
        source: 'action-1',
        target: 'start-1',
        sourceHandle: null,
        targetHandle: null,
      }),
    ).toBe(false)

    expect(
      validate({
        source: 'end-1',
        target: 'action-1',
        sourceHandle: null,
        targetHandle: null,
      }),
    ).toBe(false)
  })

  it('ignores invalid handles when checking whether a default output is occupied', () => {
    const actionNode = createNode('action-1', 'action')
    const targetNode = createNode('end-1', 'end')

    render(
      <WorkflowCanvas
        nodes={[actionNode, targetNode]}
        edges={[createEdge('action-1', 'end-1', 'invalid-handle')]}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
        onNodeDrop={vi.fn()}
      />,
    )

    expect(
      getReactFlowProps().isValidConnection({
        source: 'action-1',
        target: 'end-1',
        sourceHandle: null,
        targetHandle: null,
      }),
    ).toBe(true)
  })

  it('does not forward a position change without a position', () => {
    const onNodePositionChange = vi.fn()

    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodeDrop={vi.fn()}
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

  it('ignores unsupported dropped node types', () => {
    const onNodeDrop = vi.fn()

    render(
      <WorkflowCanvas
        nodes={[]}
        edges={[]}
        onNodePositionChange={vi.fn()}
        onNodeSelectionChange={vi.fn()}
        onEdgeSelectionChange={vi.fn()}
        onConnect={vi.fn()}
        onNodeDelete={vi.fn()}
        onEdgeDelete={vi.fn()}
        onNodeDrop={onNodeDrop}
      />,
    )

    getReactFlowProps().onDrop?.({
      preventDefault: vi.fn(),
      dataTransfer: {
        getData: vi.fn().mockReturnValue('unsupported'),
      },
      clientX: 100,
      clientY: 200,
    } as never)

    expect(onNodeDrop).not.toHaveBeenCalled()
  })
})
