import type { ChangeEvent } from 'react'

import './condition-config-form.css'

import type { ConditionConfig } from '../../../../domain/workflow/models/condition-config'
import type { ConditionOperator } from '../../../../domain/workflow/types/condition-operator'
import { ConditionOperandField } from './condition-operand-field'

type ConditionConfigFormProps = {
  config: ConditionConfig
  onChange: (config: ConditionConfig) => void
}

export function ConditionConfigForm({ config, onChange }: ConditionConfigFormProps) {
  function handleOperatorChange(event: ChangeEvent<HTMLSelectElement>) {
    onChange({
      ...config,
      operator: event.target.value as ConditionOperator,
    })
  }

  return (
    <div className="condition-config-form">
      <h4>Condition Configuration</h4>

      <label>
        Operator
        <select value={config.operator} onChange={handleOperatorChange}>
          <option value="equal">Equal</option>
          <option value="greater-than">Greater Than</option>
          <option value="contains">Contains</option>
        </select>
      </label>

      <ConditionOperandField
        label="Left Operand"
        operand={config.leftOperand}
        onChange={(leftOperand) =>
          onChange({
            ...config,
            leftOperand,
          })
        }
      />

      <ConditionOperandField
        label="Right Operand"
        operand={config.rightOperand}
        onChange={(rightOperand) =>
          onChange({
            ...config,
            rightOperand,
          })
        }
      />
    </div>
  )
}
