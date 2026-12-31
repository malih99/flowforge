import { act, fireEvent, render, screen } from '@testing-library/react'
import { vi, describe, expect, it, beforeEach } from 'vitest'

import type { Workflow } from '../../../../domain/workflow/models/workflow'
import { WorkflowCanvas } from '../../canvas/components/workflow-canvas'
import { WorkflowEditor } from '../workflow-editor'

vi.mock('../../canvas/components/workflow-canvas', () => ({
  WorkflowCanvas: vi.fn(() => <div data-testid="workflow-canvas" />),
}))

const initialWorkflow: Workflow = {
  id: 'workflow-1',
  name: 'Test Workflow',
  description: 'Workflow editor test',
  nodes: [
    {
      id: 'start-1',
      type: 'start',
      label: 'Start',
      position: { x: 100, y: 100 },
      config: { initialValues: {} },
    },
    {
      id: 'end-1',
      type: 'end',
      label: 'End',
      position: { x: 400, y: 100 },
    },
    {
      id: 'action-1',
      type: 'action',
      label: 'Action',
      position: { x: 250, y: 250 },
      config: {
        operation: 'set-variable',
        variableName: 'result',
        value: 'done',
      },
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

const workflowWithCondition: Workflow = {
  ...initialWorkflow,
  nodes: [
    ...initialWorkflow.nodes,
    {
      id: 'condition-1',
      type: 'condition',
      label: 'Condition',
      position: { x: 350, y: 250 },
      config: {
        operator: 'equal',
        leftOperand: {
          kind: 'literal',
          value: 10,
        },
        rightOperand: {
          kind: 'variable',
          variableName: 'counter',
        },
      },
    },
  ],
}

describe('WorkflowEditor', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('adds and selects an action node when its palette button is clicked', () => {
    const newNodeId = '550e8400-e29b-41d4-a716-446655440002'

    vi.spyOn(crypto, 'randomUUID').mockReturnValue(newNodeId)

    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    fireEvent.click(screen.getByRole('button', { name: 'Add Action node' }))

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.nodes).toHaveLength(4)

    expect(updatedProps?.nodes.find((node) => node.id === newNodeId)).toMatchObject({
      id: newNodeId,
      type: 'action',
      selected: true,
      data: {
        node: {
          type: 'action',
          label: 'New Action',
        },
      },
    })
  })

  it('does not rerender when deleting a non-existing node', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(vi.mocked(WorkflowCanvas)).toHaveBeenCalledTimes(1)

    act(() => {
      initialProps?.onNodeDelete('missing-node')
    })

    expect(vi.mocked(WorkflowCanvas)).toHaveBeenCalledTimes(1)
  })

  it('clears node selection when an edge is selected', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      initialProps?.onNodeSelectionChange('start-1', true)
    })

    const nodeSelectedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(nodeSelectedProps?.nodes.find((node) => node.id === 'start-1')?.selected).toBe(true)

    act(() => {
      nodeSelectedProps?.onEdgeSelectionChange('edge-1', true)
    })

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.edges[0]?.selected).toBe(true)
    expect(updatedProps?.nodes.find((node) => node.id === 'start-1')?.selected).toBe(false)
  })

  it('clears edge selection when a node is selected', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      initialProps?.onEdgeSelectionChange('edge-1', true)
    })

    const edgeSelectedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(edgeSelectedProps?.edges[0]?.selected).toBe(true)

    act(() => {
      edgeSelectedProps?.onNodeSelectionChange('start-1', true)
    })

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.nodes.find((node) => node.id === 'start-1')?.selected).toBe(true)
    expect(updatedProps?.edges[0]?.selected).toBe(false)
  })

  it('removes an edge without removing its connected nodes', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      initialProps?.onEdgeDelete('edge-1')
    })

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.nodes).toHaveLength(3)
    expect(updatedProps?.edges).toHaveLength(0)
  })

  it('removes a node and its connected edges', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      initialProps?.onNodeDelete('start-1')
    })

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.nodes).toHaveLength(2)
    expect(updatedProps?.nodes.some((node) => node.id === 'start-1')).toBe(false)
    expect(updatedProps?.edges).toHaveLength(0)
  })

  it('converts a canvas connection into a domain edge', () => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('550e8400-e29b-41d4-a716-446655440001')

    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      initialProps?.onConnect({
        source: 'start-1',
        target: 'action-1',
        sourceHandle: 'true',
        targetHandle: null,
      })
    })

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.edges).toHaveLength(2)

    expect(updatedProps?.edges[1]).toMatchObject({
      id: '550e8400-e29b-41d4-a716-446655440001',
      source: 'start-1',
      target: 'action-1',
      sourceHandle: 'true',
      data: {
        branch: 'true',
      },
    })
  })

  it('updates the domain node position when a canvas node moves', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      initialProps?.onNodePositionChange('start-1', { x: 250, y: 180 })
    })

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.nodes[0]).toMatchObject({
      id: 'start-1',
      position: { x: 250, y: 180 },
    })
  })

  it('adds and selects a node when it is dropped onto the canvas', () => {
    const newNodeId = '550e8400-e29b-41d4-a716-446655440003'

    vi.spyOn(crypto, 'randomUUID').mockReturnValue(newNodeId)

    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      initialProps?.onNodeDrop('action', { x: 700, y: 350 })
    })

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.nodes).toHaveLength(4)

    expect(updatedProps?.nodes.find((node) => node.id === newNodeId)).toMatchObject({
      id: newNodeId,
      type: 'action',
      position: { x: 700, y: 350 },
      selected: true,
      data: {
        node: {
          id: newNodeId,
          type: 'action',
          label: 'New Action',
          position: { x: 700, y: 350 },
        },
      },
    })
  })

  it('does not add another Start node when a Start node is dropped', () => {
    const randomUUID = vi.spyOn(crypto, 'randomUUID')

    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      initialProps?.onNodeDrop('start', { x: 700, y: 350 })
    })

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.nodes).toHaveLength(3)
    expect(updatedProps?.nodes.filter((node) => node.type === 'start')).toHaveLength(1)
    expect(randomUUID).not.toHaveBeenCalled()
  })

  it('renders an empty state when no node is selected', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    expect(screen.getByRole('heading', { name: 'Inspector' })).toBeInTheDocument()
    expect(screen.getByText('Select a node to inspect its configuration.')).toBeInTheDocument()
  })

  it('displays the selected node information in the inspector', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const canvasProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      canvasProps?.onNodeSelectionChange('action-1', true)
    })

    expect(screen.getByRole('textbox', { name: 'Node name' })).toHaveValue('Action')
    expect(screen.getByText('action')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Action Configuration' })).toBeInTheDocument()

    expect(screen.getByRole('combobox', { name: 'Operation' })).toHaveValue('set-variable')

    expect(screen.getByDisplayValue('result')).toBeInTheDocument()
    expect(screen.getByDisplayValue('done')).toBeInTheDocument()
  })

  it('updates the selected node label through the inspector and canvas', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const canvasProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      canvasProps?.onNodeSelectionChange('action-1', true)
    })

    const nodeNameInput = screen.getByRole('textbox', { name: 'Node name' })

    fireEvent.change(nodeNameInput, {
      target: { value: 'Process Order' },
    })

    expect(nodeNameInput).toHaveValue('Process Order')

    const updatedCanvasProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]
    const updatedNode = updatedCanvasProps?.nodes.find((node) => node.id === 'action-1')

    expect(updatedNode?.data.node.label).toBe('Process Order')
  })

  it('updates action configuration through the inspector', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const canvasProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      canvasProps?.onNodeSelectionChange('action-1', true)
    })

    expect(screen.getByLabelText('Operation')).toHaveValue('set-variable')
    expect(screen.getByDisplayValue('result')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Operation'), {
      target: { value: 'increment-number' },
    })

    expect(screen.getByLabelText('Operation')).toHaveValue('increment-number')
    expect(screen.getByLabelText('Amount')).toHaveValue(0)
    expect(screen.queryByLabelText('Value')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Amount'), {
      target: { value: '5' },
    })

    expect(screen.getByLabelText('Amount')).toHaveValue(5)
  })

  it('displays and updates condition configuration through the inspector', () => {
    render(<WorkflowEditor initialWorkflow={workflowWithCondition} />)

    const canvasProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      canvasProps?.onNodeSelectionChange('condition-1', true)
    })

    expect(screen.getByRole('heading', { name: 'Condition Configuration' })).toBeInTheDocument()

    expect(screen.getByLabelText('Operator')).toHaveValue('equal')

    fireEvent.change(screen.getByLabelText('Operator'), {
      target: { value: 'contains' },
    })

    expect(screen.getByLabelText('Operator')).toHaveValue('contains')
  })

  it('updates start node configuration through the inspector', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const initialProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    act(() => {
      initialProps?.onNodeSelectionChange('start-1', true)
    })

    expect(screen.getByText('Initial Variables')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Add Variable' }))

    fireEvent.change(screen.getByPlaceholderText('Variable name'), {
      target: { value: 'counter' },
    })

    fireEvent.change(screen.getByPlaceholderText('Value'), {
      target: { value: '10' },
    })

    act(() => {
      vi.mocked(WorkflowCanvas).mock.lastCall?.[0].onNodeSelectionChange('action-1', true)
    })

    expect(screen.getByRole('heading', { name: 'Action Configuration' })).toBeInTheDocument()

    act(() => {
      vi.mocked(WorkflowCanvas).mock.lastCall?.[0].onNodeSelectionChange('start-1', true)
    })

    expect(screen.getByDisplayValue('counter')).toBeInTheDocument()
    expect(screen.getByDisplayValue('10')).toBeInTheDocument()
  })

  it('renders the workflow canvas', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    expect(screen.getByTestId('workflow-canvas')).toBeInTheDocument()
  })

  it('converts domain nodes and edges to canvas elements', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const props = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(props).toBeDefined()
    expect(props?.nodes).toHaveLength(3)
    expect(props?.edges).toHaveLength(1)

    expect(props?.nodes[0]).toMatchObject({
      id: 'start-1',
      type: 'start',
      position: { x: 100, y: 100 },
      selected: false,
    })

    expect(props?.nodes[2]).toMatchObject({
      id: 'action-1',
      type: 'action',
      position: { x: 250, y: 250 },
      selected: false,
    })

    expect(props?.edges[0]).toMatchObject({
      id: 'edge-1',
      source: 'start-1',
      target: 'end-1',
      selected: false,
    })
  })

  it('passes validation errors to their corresponding canvas nodes', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const props = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    const actionNode = props?.nodes.find((node) => node.id === 'action-1')
    const startNode = props?.nodes.find((node) => node.id === 'start-1')

    expect(actionNode?.data.validationErrors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: 'INVALID_NODE_OUTPUT_COUNT',
          nodeId: 'action-1',
        }),
        expect.objectContaining({
          code: 'UNREACHABLE_NODE',
          nodeId: 'action-1',
        }),
      ]),
    )

    expect(startNode?.data.validationErrors).toHaveLength(0)
  })

  it('selects and focuses a node when its diagnostic issue is clicked', () => {
    render(<WorkflowEditor initialWorkflow={initialWorkflow} />)

    const issueButton = screen.getByRole('button', {
      name: /INVALID_NODE_OUTPUT_COUNT/,
    })

    fireEvent.click(issueButton)

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.nodes.find((node) => node.id === 'action-1')?.selected).toBe(true)

    expect(updatedProps?.focusTarget).toEqual({
      type: 'node',
      id: 'action-1',
    })
  })

  it('selects and focuses an edge when its diagnostic issue is clicked', () => {
    const workflowWithInvalidEdge: Workflow = {
      ...initialWorkflow,
      edges: [
        {
          id: 'edge-1',
          source: 'start-1',
          target: 'missing-node',
        },
      ],
    }

    render(<WorkflowEditor initialWorkflow={workflowWithInvalidEdge} />)

    const issueButton = screen.getByRole('button', {
      name: /INVALID_EDGE_TARGET/,
    })

    fireEvent.click(issueButton)

    const updatedProps = vi.mocked(WorkflowCanvas).mock.lastCall?.[0]

    expect(updatedProps?.edges.find((edge) => edge.id === 'edge-1')?.selected).toBe(true)

    expect(updatedProps?.focusTarget).toEqual({
      type: 'edge',
      id: 'edge-1',
    })
  })
})
