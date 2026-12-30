import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { ValidationError } from '../../../../domain/workflow/validation/validation-error'
import { DiagnosticsPanel } from '../diagnostics-panel'

const errors: ValidationError[] = [
  {
    code: 'INVALID_NODE_OUTPUT_COUNT',
    message: 'Action node must have exactly one output.',
    nodeId: 'action-1',
  },
  {
    code: 'INVALID_EDGE_TARGET',
    message: 'Edge target does not exist.',
    edgeId: 'edge-1',
  },
  {
    code: 'MISSING_START_NODE',
    message: 'Workflow must contain a Start node.',
  },
]

describe('DiagnosticsPanel', () => {
  it('renders the validation errors with their codes and messages', () => {
    render(<DiagnosticsPanel errors={errors} onIssueSelect={vi.fn()} />)

    expect(screen.getByText('INVALID_NODE_OUTPUT_COUNT')).toBeInTheDocument()
    expect(screen.getByText('Action node must have exactly one output.')).toBeInTheDocument()

    expect(screen.getByText('INVALID_EDGE_TARGET')).toBeInTheDocument()
    expect(screen.getByText('Edge target does not exist.')).toBeInTheDocument()

    expect(screen.getByText('MISSING_START_NODE')).toBeInTheDocument()
    expect(screen.getByText('Workflow must contain a Start node.')).toBeInTheDocument()
  })

  it('displays the related node or edge reference', () => {
    render(<DiagnosticsPanel errors={errors} onIssueSelect={vi.fn()} />)

    expect(screen.getByText('Node: action-1')).toBeInTheDocument()
    expect(screen.getByText('Edge: edge-1')).toBeInTheDocument()
    expect(screen.getByText('Workflow')).toBeInTheDocument()
  })

  it('calls onIssueSelect with the clicked validation error', () => {
    const onIssueSelect = vi.fn()

    render(<DiagnosticsPanel errors={errors} onIssueSelect={onIssueSelect} />)

    fireEvent.click(screen.getByRole('button', { name: /INVALID_NODE_OUTPUT_COUNT/i }))

    expect(onIssueSelect).toHaveBeenCalledTimes(1)
    expect(onIssueSelect).toHaveBeenCalledWith(errors[0])
  })

  it('renders an empty state when there are no validation errors', () => {
    render(<DiagnosticsPanel errors={[]} onIssueSelect={vi.fn()} />)

    expect(screen.getByText(/no validation issues/i)).toBeInTheDocument()
  })
})
