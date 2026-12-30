import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { NodeProps } from '@xyflow/react'

import type { WorkflowNode } from '../../../../../domain/workflow/models/workflow-node'
import type { WorkflowCanvasNode } from '../../types'

import { StartNodeView } from '../start-node'
import { ActionNodeView } from '../action-node'
import { ConditionNodeView } from '../condition-node'
import { EndNodeView } from '../end-node'

vi.mock('@xyflow/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@xyflow/react')>()

  return {
    ...actual,
    Handle: ({ type, position, id }: { type: string; position: string; id?: string }) => (
      <div data-testid="node-handle" data-type={type} data-position={position} data-id={id} />
    ),
    Position: {
      Top: 'top',
      Bottom: 'bottom',
    },
  }
})

function renderNode(
  Component: (props: NodeProps<WorkflowCanvasNode>) => React.ReactNode,
  node: WorkflowNode,
  selected = false,
) {
  const props = {
    id: node.id,
    type: node.type,
    data: { node },
    selected,
  } as NodeProps<WorkflowCanvasNode>

  return render(<Component {...props} />)
}

describe('Workflow Node Renderers', () => {
  const startNode: WorkflowNode = {
    id: 'start-1',
    type: 'start',
    label: 'Start Workflow',
    position: { x: 0, y: 0 },
    config: { initialValues: {} },
  }

  const actionNode: WorkflowNode = {
    id: 'action-1',
    type: 'action',
    label: 'Set Variable',
    position: { x: 0, y: 100 },
    config: {
      operation: 'set-variable',
      variableName: 'count',
      value: 1,
    },
  }

  const conditionNode: WorkflowNode = {
    id: 'condition-1',
    type: 'condition',
    label: 'Check Condition',
    position: { x: 0, y: 200 },
    config: {
      operator: 'equal',
      leftOperand: { kind: 'literal', value: 1 },
      rightOperand: { kind: 'literal', value: 1 },
    },
  }

  const endNode: WorkflowNode = {
    id: 'end-1',
    type: 'end',
    label: 'End Workflow',
    position: { x: 0, y: 300 },
  }

  it('renders Start Node with a bottom source handle', () => {
    renderNode(StartNodeView, startNode)

    expect(screen.getByText('START')).toBeInTheDocument()
    expect(screen.getByText('Start Workflow')).toBeInTheDocument()

    expect(screen.getAllByTestId('node-handle')).toHaveLength(1)
    expect(screen.getByTestId('node-handle')).toHaveAttribute('data-type', 'source')
    expect(screen.getByTestId('node-handle')).toHaveAttribute('data-position', 'bottom')
  })

  it('renders Action Node with target and source handles', () => {
    renderNode(ActionNodeView, actionNode)

    expect(screen.getByText('ACTION')).toBeInTheDocument()
    expect(screen.getByText('Set Variable')).toBeInTheDocument()

    const handles = screen.getAllByTestId('node-handle')

    expect(handles).toHaveLength(2)
    expect(handles[0]).toHaveAttribute('data-type', 'target')
    expect(handles[1]).toHaveAttribute('data-type', 'source')
  })

  it('renders Condition Node with true and false output handles', () => {
    renderNode(ConditionNodeView, conditionNode)

    expect(screen.getByText('CONDITION')).toBeInTheDocument()
    expect(screen.getByText('Check Condition')).toBeInTheDocument()

    const handles = screen.getAllByTestId('node-handle')

    expect(handles).toHaveLength(3)
    expect(handles[0]).toHaveAttribute('data-type', 'target')
    expect(handles[1]).toHaveAttribute('data-id', 'true')
    expect(handles[2]).toHaveAttribute('data-id', 'false')
  })

  it('renders End Node with only a top target handle', () => {
    renderNode(EndNodeView, endNode)

    expect(screen.getByText('END')).toBeInTheDocument()
    expect(screen.getByText('End Workflow')).toBeInTheDocument()

    expect(screen.getAllByTestId('node-handle')).toHaveLength(1)
    expect(screen.getByTestId('node-handle')).toHaveAttribute('data-type', 'target')
    expect(screen.getByTestId('node-handle')).toHaveAttribute('data-position', 'top')
  })

  it('applies selected styling to a selected node', () => {
    const { container } = renderNode(StartNodeView, startNode, true)

    expect(container.querySelector('.workflow-node')).toHaveClass('is-selected')
  })

  it('renders a validation error indicator when the node has validation errors', () => {
    const props = {
      id: startNode.id,
      type: startNode.type,
      data: {
        node: startNode,
        validationErrors: [
          {
            code: 'INVALID_NODE_CONFIG' as const,
            message: 'Start node configuration is invalid.',
            nodeId: startNode.id,
          },
        ],
      },
      selected: false,
    } as NodeProps<WorkflowCanvasNode>

    render(<StartNodeView {...props} />)

    expect(screen.getByRole('status')).toHaveTextContent('Start node configuration is invalid.')
  })
})
