import { describe, expect, it } from 'vitest'

import { createActionConfig } from '../create-action-config'

describe('createActionConfig', () => {
  it('creates a default Set Variable configuration', () => {
    expect(createActionConfig('set-variable')).toEqual({
      operation: 'set-variable',
      variableName: 'newVariable',
      value: '',
    })
  })

  it('creates a default Increment Number configuration', () => {
    expect(createActionConfig('increment-number')).toEqual({
      operation: 'increment-number',
      variableName: 'newVariable',
      amount: 0,
    })
  })

  it('creates a default Append Text configuration', () => {
    expect(createActionConfig('append-text')).toEqual({
      operation: 'append-text',
      variableName: 'newVariable',
      text: '',
    })
  })
})
