import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { StartConfigForm } from '../start-config-form'

describe('StartConfigForm', () => {
  it('renders existing initial values', () => {
    const onChange = vi.fn()

    render(
      <StartConfigForm
        initialValues={{
          count: 10,
          name: 'FlowForge',
          enabled: true,
        }}
        onChange={onChange}
      />,
    )

    expect(screen.getByDisplayValue('count')).toBeInTheDocument()
    expect(screen.getByDisplayValue('10')).toBeInTheDocument()
    expect(screen.getByDisplayValue('name')).toBeInTheDocument()
    expect(screen.getByDisplayValue('FlowForge')).toBeInTheDocument()
    expect(screen.getByDisplayValue('enabled')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: /value/i })).toBeInTheDocument()
    expect(screen.getAllByRole('combobox')).toHaveLength(4)
  })

  it('adds a new variable', () => {
    const onChange = vi.fn()

    render(<StartConfigForm initialValues={{}} onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Add Variable' }))

    expect(screen.getByPlaceholderText('Variable name')).toBeInTheDocument()
    expect(onChange).toHaveBeenCalledWith({})
  })

  it('removes a variable', () => {
    const onChange = vi.fn()

    render(<StartConfigForm initialValues={{ count: 10 }} onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Remove count' }))

    expect(onChange).toHaveBeenLastCalledWith({})
    expect(screen.queryByDisplayValue('count')).not.toBeInTheDocument()
  })

  it('updates a variable name', () => {
    const onChange = vi.fn()

    render(<StartConfigForm initialValues={{ count: 10 }} onChange={onChange} />)

    fireEvent.change(screen.getByDisplayValue('count'), {
      target: { value: 'total' },
    })

    expect(onChange).toHaveBeenLastCalledWith({ total: 10 })
  })

  it('updates a string value', () => {
    const onChange = vi.fn()

    render(<StartConfigForm initialValues={{ name: 'FlowForge' }} onChange={onChange} />)

    fireEvent.change(screen.getByDisplayValue('FlowForge'), {
      target: { value: 'Workflow Engine' },
    })

    expect(onChange).toHaveBeenLastCalledWith({
      name: 'Workflow Engine',
    })
  })

  it('updates a number value as a number', () => {
    const onChange = vi.fn()

    render(<StartConfigForm initialValues={{ count: 10 }} onChange={onChange} />)

    fireEvent.change(screen.getByDisplayValue('10'), {
      target: { value: '25' },
    })

    expect(onChange).toHaveBeenLastCalledWith({ count: 25 })
  })

  it('updates a boolean value', () => {
    const onChange = vi.fn()

    render(<StartConfigForm initialValues={{ enabled: true }} onChange={onChange} />)

    fireEvent.change(screen.getByRole('combobox', { name: 'Value' }), {
      target: { value: 'false' },
    })

    expect(onChange).toHaveBeenLastCalledWith({ enabled: false })
  })
})
