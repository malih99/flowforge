import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ConditionOperandField } from '../condition-operand-field'

describe('ConditionOperandField', () => {
  it('renders a literal operand with its value', () => {
    const onChange = vi.fn()

    render(
      <ConditionOperandField
        label="Left Operand"
        operand={{ kind: 'literal', value: 'hello' }}
        onChange={onChange}
      />,
    )

    expect(screen.getByText('Left Operand')).toBeInTheDocument()
    expect(screen.getByDisplayValue('hello')).toBeInTheDocument()
  })

  it('renders a variable operand with its variable name', () => {
    const onChange = vi.fn()

    render(
      <ConditionOperandField
        label="Right Operand"
        operand={{ kind: 'variable', variableName: 'counter' }}
        onChange={onChange}
      />,
    )

    expect(screen.getByDisplayValue('counter')).toBeInTheDocument()
  })

  it('changes from literal to variable and resets incompatible data', () => {
    const onChange = vi.fn()

    render(
      <ConditionOperandField
        label="Left Operand"
        operand={{ kind: 'literal', value: 'old-value' }}
        onChange={onChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Operand Type'), {
      target: { value: 'variable' },
    })

    expect(onChange).toHaveBeenCalledWith({
      kind: 'variable',
      variableName: '',
    })
  })

  it('changes from variable to literal and resets incompatible data', () => {
    const onChange = vi.fn()

    render(
      <ConditionOperandField
        label="Left Operand"
        operand={{ kind: 'variable', variableName: 'counter' }}
        onChange={onChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Operand Type'), {
      target: { value: 'literal' },
    })

    expect(onChange).toHaveBeenCalledWith({
      kind: 'literal',
      value: '',
    })
  })

  it('updates a literal value', () => {
    const onChange = vi.fn()

    render(
      <ConditionOperandField
        label="Left Operand"
        operand={{ kind: 'literal', value: 'hello' }}
        onChange={onChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Value'), {
      target: { value: 'world' },
    })

    expect(onChange).toHaveBeenCalledWith({
      kind: 'literal',
      value: 'world',
    })
  })

  it('updates a variable name', () => {
    const onChange = vi.fn()

    render(
      <ConditionOperandField
        label="Left Operand"
        operand={{ kind: 'variable', variableName: 'counter' }}
        onChange={onChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Variable Name'), {
      target: { value: 'total' },
    })

    expect(onChange).toHaveBeenCalledWith({
      kind: 'variable',
      variableName: 'total',
    })
  })

  it('updates a numeric literal as a number', () => {
    const onChange = vi.fn()

    render(
      <ConditionOperandField
        label="Left Operand"
        operand={{ kind: 'literal', value: 10 }}
        onChange={onChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Value'), {
      target: { value: '25' },
    })

    expect(onChange).toHaveBeenCalledWith({
      kind: 'literal',
      value: 25,
    })
  })

  it('updates a boolean literal', () => {
    const onChange = vi.fn()

    render(
      <ConditionOperandField
        label="Left Operand"
        operand={{ kind: 'literal', value: true }}
        onChange={onChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Value'), {
      target: { value: 'false' },
    })

    expect(onChange).toHaveBeenCalledWith({
      kind: 'literal',
      value: false,
    })
  })

  it('changes the literal value type', () => {
    const onChange = vi.fn()

    render(
      <ConditionOperandField
        label="Left Operand"
        operand={{ kind: 'literal', value: 'hello' }}
        onChange={onChange}
      />,
    )

    fireEvent.change(screen.getByLabelText('Value Type'), {
      target: { value: 'number' },
    })

    expect(onChange).toHaveBeenCalledWith({
      kind: 'literal',
      value: 0,
    })
  })
})
