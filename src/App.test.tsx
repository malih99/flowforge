import { render, screen } from '@testing-library/react'
import { ReactFlow } from '@xyflow/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'

vi.mock('@xyflow/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@xyflow/react')>()

  return {
    ...actual,
    ReactFlow: vi.fn(() => <div data-testid="react-flow" />),
  }
})

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the workflow editor canvas', () => {
    render(<App />)

    expect(screen.getByRole('region', { name: 'Workflow editor' })).toBeInTheDocument()
    expect(screen.getByTestId('react-flow')).toBeInTheDocument()
    expect(ReactFlow).toHaveBeenCalledOnce()
  })

  it('renders the primary application landmarks', () => {
    render(<App />)

    expect(
      screen.getByRole('complementary', {
        name: 'Primary sidebar',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('navigation', {
        name: 'Workspace',
      }),
    ).toBeInTheDocument()

    expect(screen.getByRole('main')).toBeInTheDocument()
  })

  it('identifies the local environment', () => {
    render(<App />)

    expect(screen.getByText('Local environment')).toBeInTheDocument()
  })
})
