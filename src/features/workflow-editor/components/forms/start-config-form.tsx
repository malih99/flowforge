import type { ChangeEvent } from 'react'
import { useState } from 'react'
import './start-config-form.css'
import type { WorkflowValue } from '../../../../domain/workflow/types/workflow-value'

type StartConfigFormProps = {
  initialValues: Record<string, WorkflowValue>
  onChange: (initialValues: Record<string, WorkflowValue>) => void
}

type ValueType = 'string' | 'number' | 'boolean'

type InitialValueEntry = {
  id: number
  name: string
  value: string
  type: ValueType
}

function getValueType(value: WorkflowValue): ValueType {
  if (typeof value === 'number') return 'number'
  if (typeof value === 'boolean') return 'boolean'
  return 'string'
}

function toEntries(initialValues: Record<string, WorkflowValue>): InitialValueEntry[] {
  return Object.entries(initialValues).map(([name, value], index) => ({
    id: index,
    name,
    value: String(value),
    type: getValueType(value),
  }))
}

function parseValue(value: string, type: ValueType): WorkflowValue {
  if (type === 'number') return Number(value)
  if (type === 'boolean') return value === 'true'
  return value
}

export function StartConfigForm({ initialValues, onChange }: StartConfigFormProps) {
  const [entries, setEntries] = useState<InitialValueEntry[]>(() => toEntries(initialValues))

  function commitEntries(nextEntries: InitialValueEntry[]) {
    setEntries(nextEntries)

    const nextValues: Record<string, WorkflowValue> = {}

    nextEntries.forEach((entry) => {
      const name = entry.name.trim()

      if (!name) return

      nextValues[name] = parseValue(entry.value, entry.type)
    })

    onChange(nextValues)
  }

  function updateEntry(id: number, updates: Partial<Omit<InitialValueEntry, 'id'>>) {
    const nextEntries = entries.map((entry) => (entry.id === id ? { ...entry, ...updates } : entry))

    commitEntries(nextEntries)
  }

  function addEntry() {
    const nextId = entries.reduce((maxId, entry) => Math.max(maxId, entry.id), -1) + 1

    commitEntries([
      ...entries,
      {
        id: nextId,
        name: '',
        value: '',
        type: 'string',
      },
    ])
  }

  function removeEntry(id: number) {
    commitEntries(entries.filter((entry) => entry.id !== id))
  }

  return (
    <div className="start-config-form">
      <h4>Initial Variables</h4>

      {entries.length === 0 && (
        <p className="start-config-form__empty">No initial variables defined.</p>
      )}

      {entries.map((entry) => (
        <div className="start-config-form__entry" key={entry.id}>
          <label>
            Variable Name
            <input
              type="text"
              value={entry.name}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                updateEntry(entry.id, { name: event.target.value })
              }
              placeholder="Variable name"
            />
          </label>

          <label>
            Type
            <select
              value={entry.type}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                updateEntry(entry.id, {
                  type: event.target.value as ValueType,
                  value:
                    event.target.value === 'boolean'
                      ? 'false'
                      : event.target.value === 'number'
                        ? '0'
                        : '',
                })
              }
            >
              <option value="string">String</option>
              <option value="number">Number</option>
              <option value="boolean">Boolean</option>
            </select>
          </label>

          <label>
            Value
            {entry.type === 'boolean' ? (
              <select
                value={entry.value}
                onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                  updateEntry(entry.id, { value: event.target.value })
                }
              >
                <option value="true">True</option>
                <option value="false">False</option>
              </select>
            ) : (
              <input
                type={entry.type === 'number' ? 'number' : 'text'}
                value={entry.value}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  updateEntry(entry.id, { value: event.target.value })
                }
                placeholder="Value"
              />
            )}
          </label>

          <button
            type="button"
            onClick={() => removeEntry(entry.id)}
            aria-label={`Remove ${entry.name || 'variable'}`}
          >
            Remove
          </button>
        </div>
      ))}

      <button type="button" onClick={addEntry}>
        Add Variable
      </button>
    </div>
  )
}
