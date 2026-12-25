import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { ConditionConfig } from '../../../../../domain/workflow/models/condition-config'
import { ConditionConfigForm } from '../condition-config-form'

const initialConfig: ConditionConfig = {
  operator: 'equal',
  leftOperand: {
    kind: 'literal',
    value: 'hello',
  },
  rightOperand: {
    kind: 'variable',
    variableName: 'message',
  },
}

describe('ConditionConfigForm', () => {
  it('renders the operator and both operands', () => {
    const onChange = vi.fn()

    render(<ConditionConfigForm config={initialConfig} onChange={onChange} />)

    expect(screen.getByRole('heading', { name: 'Condition Configuration' })).toBeInTheDocument()

    expect(screen.getByLabelText('Operator')).toHaveValue('equal')
    expect(screen.getByDisplayValue('hello')).toBeInTheDocument()
    expect(screen.getByDisplayValue('message')).toBeInTheDocument()
  })

  it('updates the operator without changing operands', () => {
    const onChange = vi.fn()

    render(<ConditionConfigForm config={initialConfig} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Operator'), {
      target: { value: 'contains' },
    })

    expect(onChange).toHaveBeenCalledWith({
      ...initialConfig,
      operator: 'contains',
    })
  })

  it('updates the left operand without changing the right operand', () => {
    const onChange = vi.fn()

    render(<ConditionConfigForm config={initialConfig} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Value'), {
      target: { value: 'updated' },
    })

    expect(onChange).toHaveBeenCalledWith({
      ...initialConfig,
      leftOperand: {
        kind: 'literal',
        value: 'updated',
      },
    })
  })

  it('updates the right operand without changing the left operand', () => {
    const onChange = vi.fn()

    render(<ConditionConfigForm config={initialConfig} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Variable Name'), {
      target: { value: 'status' },
    })

    expect(onChange).toHaveBeenCalledWith({
      ...initialConfig,
      rightOperand: {
        kind: 'variable',
        variableName: 'status',
      },
    })
  })
})
