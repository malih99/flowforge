import type { ValidationError } from '../../../domain/workflow/validation/validation-error'
import './diagnostics-panel.css'

type DiagnosticsPanelProps = {
  errors: ValidationError[]
  onIssueSelect: (error: ValidationError) => void
}

export function DiagnosticsPanel({ errors, onIssueSelect }: DiagnosticsPanelProps) {
  return (
    <section className="diagnostics-panel" aria-labelledby="diagnostics-panel-title">
      <header className="diagnostics-panel__header">
        <h2 id="diagnostics-panel-title">Diagnostics</h2>
        <span className="diagnostics-panel__count">{errors.length}</span>
      </header>

      {errors.length === 0 ? (
        <p className="diagnostics-panel__empty">No validation issues found.</p>
      ) : (
        <ul className="diagnostics-panel__list">
          {errors.map((error, index) => {
            const reference = error.nodeId
              ? `Node: ${error.nodeId}`
              : error.edgeId
                ? `Edge: ${error.edgeId}`
                : 'Workflow'

            return (
              <li key={`${error.code}-${error.nodeId ?? error.edgeId ?? 'workflow'}-${index}`}>
                <button
                  type="button"
                  className="diagnostics-panel__issue"
                  onClick={() => onIssueSelect(error)}
                >
                  <span className="diagnostics-panel__issue-code">{error.code}</span>

                  <span className="diagnostics-panel__issue-message">{error.message}</span>

                  <span className="diagnostics-panel__issue-reference">{reference}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
