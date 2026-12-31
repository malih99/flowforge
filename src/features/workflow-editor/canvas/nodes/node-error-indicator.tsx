import type { ValidationError } from '../../../../domain/workflow/validation/validation-error'

type NodeErrorIndicatorProps = {
  errors?: ValidationError[]
}

export function NodeErrorIndicator({ errors = [] }: NodeErrorIndicatorProps) {
  const firstError = errors[0]

  if (!firstError) {
    return null
  }

  return (
    <div
      className="workflow-node__error"
      role="status"
      aria-label={`${errors.length} validation ${errors.length === 1 ? 'error' : 'errors'}`}
    >
      <span className="workflow-node__error-icon" aria-hidden="true">
        !
      </span>

      <span className="workflow-node__error-message">{firstError.message}</span>

      {errors.length > 1 && (
        <span className="workflow-node__error-count">+{errors.length - 1}</span>
      )}
    </div>
  )
}
