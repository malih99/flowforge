import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { ActionConfig } from '../../../../../domain/workflow/models/action-config'
import { ActionConfigForm } from '../action-config-form'

describe('ActionConfigForm', () => {
  it('renders Set Variable fields', () => {
    const config: ActionConfig = {
      operation: 'set-variable',
      variableName: 'result',
      value: 'done',
    }

    render(<ActionConfigForm config={config} onChange={vi.fn()} />)

    expect(screen.getByRole('combobox', { name: 'Operation' })).toHaveValue('set-variable')
    expect(screen.getByDisplayValue('result')).toBeInTheDocument()
    expect(screen.getByDisplayValue('done')).toBeInTheDocument()
    expect(screen.queryByLabelText('Amount')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Text')).not.toBeInTheDocument()
  })

  it('renders Increment Number fields', () => {
    const config: ActionConfig = {
      operation: 'increment-number',
      variableName: 'counter',
      amount: 5,
    }

    render(<ActionConfigForm config={config} onChange={vi.fn()} />)

    expect(screen.getByDisplayValue('counter')).toBeInTheDocument()
    expect(screen.getByLabelText('Amount')).toHaveValue(5)
    expect(screen.queryByLabelText('Value')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Text')).not.toBeInTheDocument()
  })

  it('renders Append Text fields', () => {
    const config: ActionConfig = {
      operation: 'append-text',
      variableName: 'message',
      text: ' world',
    }

    render(<ActionConfigForm config={config} onChange={vi.fn()} />)

    expect(screen.getByDisplayValue('message')).toBeInTheDocument()
    expect(screen.getByLabelText('Text')).toHaveValue(' world')
    expect(screen.queryByLabelText('Value')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Amount')).not.toBeInTheDocument()
  })

  it('updates the variable name', () => {
    const onChange = vi.fn()
    const config: ActionConfig = {
      operation: 'set-variable',
      variableName: 'result',
      value: 'done',
    }

    render(<ActionConfigForm config={config} onChange={onChange} />)

    fireEvent.change(screen.getByDisplayValue('result'), {
      target: { value: 'output' },
    })

    expect(onChange).toHaveBeenCalledWith({
      operation: 'set-variable',
      variableName: 'output',
      value: 'done',
    })
  })

  it('updates the Set Variable value', () => {
    const onChange = vi.fn()
    const config: ActionConfig = {
      operation: 'set-variable',
      variableName: 'result',
      value: 'done',
    }

    render(<ActionConfigForm config={config} onChange={onChange} />)

    fireEvent.change(screen.getByDisplayValue('done'), {
      target: { value: 'completed' },
    })

    expect(onChange).toHaveBeenCalledWith({
      operation: 'set-variable',
      variableName: 'result',
      value: 'completed',
    })
  })

  it('updates the Increment Number amount as a number', () => {
    const onChange = vi.fn()
    const config: ActionConfig = {
      operation: 'increment-number',
      variableName: 'counter',
      amount: 5,
    }

    render(<ActionConfigForm config={config} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Amount'), {
      target: { value: '10' },
    })

    expect(onChange).toHaveBeenCalledWith({
      operation: 'increment-number',
      variableName: 'counter',
      amount: 10,
    })
  })

  it('updates the Append Text value', () => {
    const onChange = vi.fn()
    const config: ActionConfig = {
      operation: 'append-text',
      variableName: 'message',
      text: 'hello',
    }

    render(<ActionConfigForm config={config} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText('Text'), {
      target: { value: 'hello world' },
    })

    expect(onChange).toHaveBeenCalledWith({
      operation: 'append-text',
      variableName: 'message',
      text: 'hello world',
    })
  })

  it('replaces the previous configuration when the operation changes', () => {
    const onChange = vi.fn()
    const config: ActionConfig = {
      operation: 'set-variable',
      variableName: 'result',
      value: 'done',
    }

    render(<ActionConfigForm config={config} onChange={onChange} />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Operation' }), {
      target: { value: 'increment-number' },
    })

    expect(onChange).toHaveBeenCalledWith({
      operation: 'increment-number',
      variableName: 'newVariable',
      amount: 0,
    })
  })
})
