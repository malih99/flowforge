import type { ActionConfig } from '../../../domain/workflow/models/action-config'
import type { ActionOperation } from '../../../domain/workflow/types/action-operation'

export function createActionConfig(operation: ActionOperation): ActionConfig {
  switch (operation) {
    case 'set-variable':
      return {
        operation: 'set-variable',
        variableName: 'newVariable',
        value: '',
      }

    case 'increment-number':
      return {
        operation: 'increment-number',
        variableName: 'newVariable',
        amount: 0,
      }

    case 'append-text':
      return {
        operation: 'append-text',
        variableName: 'newVariable',
        text: '',
      }
  }
}
