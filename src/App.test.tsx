import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import App from './App'

describe('App', () => {
  it('renders the FlowForge welcome heading', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', {
        name: 'Build workflows with clarity.',
      }),
    ).toBeInTheDocument()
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
