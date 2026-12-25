import type { ChangeEvent } from 'react'

import './action-config-form.css'

import type { ActionConfig } from '../../../../domain/workflow/models/action-config'
import type { ActionOperation } from '../../../../domain/workflow/types/action-operation'
import { createActionConfig } from '../../factories/create-action-config'

type ActionConfigFormProps = {
  config: ActionConfig
  onChange: (config: ActionConfig) => void
}

export function ActionConfigForm({ config, onChange }: ActionConfigFormProps) {
  function handleOperationChange(event: ChangeEvent<HTMLSelectElement>) {
    const operation = event.target.value as ActionOperation

    onChange(createActionConfig(operation))
  }

  return (
    <div className="action-config-form">
      <h4>Action Configuration</h4>

      <label>
        Operation
        <select value={config.operation} onChange={handleOperationChange}>
          <option value="set-variable">Set Variable</option>
          <option value="increment-number">Increment Number</option>
          <option value="append-text">Append Text</option>
        </select>
      </label>

      <label>
        Variable Name
        <input
          type="text"
          value={config.variableName}
          onChange={(event) =>
            onChange({
              ...config,
              variableName: event.target.value,
            })
          }
          placeholder="Variable name"
        />
      </label>

      {config.operation === 'set-variable' && (
        <label>
          Value
          <input
            type={typeof config.value === 'number' ? 'number' : 'text'}
            value={String(config.value)}
            onChange={(event) => {
              const value =
                typeof config.value === 'number' ? Number(event.target.value) : event.target.value

              onChange({
                ...config,
                value,
              })
            }}
            placeholder="Value"
          />
        </label>
      )}

      {config.operation === 'increment-number' && (
        <label>
          Amount
          <input
            type="number"
            value={config.amount}
            onChange={(event) =>
              onChange({
                ...config,
                amount: Number(event.target.value),
              })
            }
            placeholder="Amount"
          />
        </label>
      )}

      {config.operation === 'append-text' && (
        <label>
          Text
          <input
            type="text"
            value={config.text}
            onChange={(event) =>
              onChange({
                ...config,
                text: event.target.value,
              })
            }
            placeholder="Text to append"
          />
        </label>
      )}
    </div>
  )
}
