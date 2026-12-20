import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { NodePalette } from '../node-palette'

describe('NodePalette', () => {
  it('renders all four node types', () => {
    render(<NodePalette hasStartNode={false} onAddNode={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Add Start node' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Add Action node' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Add Condition node' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Add End node' })).toBeEnabled()
  })

  it('disables the start button when a start node already exists', () => {
    render(<NodePalette hasStartNode onAddNode={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Add Start node' })).toBeDisabled()
  })

  it('enables the start button when no start node exists', () => {
    render(<NodePalette hasStartNode={false} onAddNode={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Add Start node' })).toBeEnabled()
  })

  it.each(['start', 'action', 'condition', 'end'] as const)(
    'calls onAddNode with %s when its button is clicked',
    (type) => {
      const onAddNode = vi.fn()

      render(<NodePalette hasStartNode={false} onAddNode={onAddNode} />)

      fireEvent.click(
        screen.getByRole('button', {
          name: `Add ${type === 'start' ? 'Start' : type === 'action' ? 'Action' : type === 'condition' ? 'Condition' : 'End'} node`,
        }),
      )

      expect(onAddNode).toHaveBeenCalledExactlyOnceWith(type)
    },
  )
})
