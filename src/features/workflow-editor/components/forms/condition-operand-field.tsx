import type { ChangeEvent } from 'react'

import type { ConditionOperand } from '../../../../domain/workflow/types/condition-operand'
import type { WorkflowValue } from '../../../../domain/workflow/types/workflow-value'

type ConditionOperandFieldProps = {
  label: string
  operand: ConditionOperand
  onChange: (operand: ConditionOperand) => void
}

type ValueType = 'string' | 'number' | 'boolean'

function getValueType(value: WorkflowValue): ValueType {
  if (typeof value === 'number') return 'number'
  if (typeof value === 'boolean') return 'boolean'
  return 'string'
}

function parseValue(value: string, type: ValueType): WorkflowValue {
  if (type === 'number') return Number(value)
  if (type === 'boolean') return value === 'true'
  return value
}

export function ConditionOperandField({ label, operand, onChange }: ConditionOperandFieldProps) {
  function handleKindChange(event: ChangeEvent<HTMLSelectElement>) {
    const kind = event.target.value

    if (kind === 'variable') {
      onChange({
        kind: 'variable',
        variableName: '',
      })
      return
    }

    onChange({
      kind: 'literal',
      value: '',
    })
  }

  return (
    <fieldset className="condition-operand-field">
      <legend>{label}</legend>

      <label>
        Operand Type
        <select value={operand.kind} onChange={handleKindChange}>
          <option value="literal">Literal</option>
          <option value="variable">Variable</option>
        </select>
      </label>

      {operand.kind === 'variable' ? (
        <label>
          Variable Name
          <input
            type="text"
            value={operand.variableName}
            onChange={(event) =>
              onChange({
                kind: 'variable',
                variableName: event.target.value,
              })
            }
            placeholder="Variable name"
          />
        </label>
      ) : (
        <>
          <label>
            Value Type
            <select
              value={getValueType(operand.value)}
              onChange={(event) => {
                const type = event.target.value as ValueType

                const defaultValue: WorkflowValue =
                  type === 'number' ? 0 : type === 'boolean' ? false : ''

                onChange({
                  kind: 'literal',
                  value: defaultValue,
                })
              }}
            >
              <option value="string">String</option>
              <option value="number">Number</option>
              <option value="boolean">Boolean</option>
            </select>
          </label>

          <label>
            Value
            {typeof operand.value === 'boolean' ? (
              <select
                value={String(operand.value)}
                onChange={(event) =>
                  onChange({
                    kind: 'literal',
                    value: event.target.value === 'true',
                  })
                }
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            ) : (
              <input
                type={typeof operand.value === 'number' ? 'number' : 'text'}
                value={String(operand.value)}
                onChange={(event) =>
                  onChange({
                    kind: 'literal',
                    value: parseValue(event.target.value, getValueType(operand.value)),
                  })
                }
                placeholder="Value"
              />
            )}
          </label>
        </>
      )}
    </fieldset>
  )
}
