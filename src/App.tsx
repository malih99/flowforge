import './App.css'

import { WorkflowEditor } from './features/workflow-editor/components/workflow-editor'
import { initialWorkflow } from './features/workflow-editor/data/initial-workflow'

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Primary sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-name">FlowForge</span>
        </div>

        <nav className="sidebar-navigation" aria-label="Workspace">
          <p className="sidebar-section-label">WORKSPACE</p>

          <div className="navigation-item" aria-current="page">
            <span className="navigation-indicator" aria-hidden="true" />
            <span>Workflows</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          <span className="sidebar-footer-label">LOCAL-FIRST</span>
          <p>Workflows stay in your browser.</p>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-heading">
            <p className="topbar-eyebrow">WORKSPACE</p>
            <p className="topbar-title">Workflow editor</p>
          </div>

          <div className="environment-indicator">
            <span className="environment-dot" aria-hidden="true" />
            <span>Local environment</span>
          </div>
        </header>

        <main className="workspace">
          <section className="workspace-editor" aria-label="Workflow editor">
            <WorkflowEditor initialWorkflow={initialWorkflow} />
          </section>
        </main>
      </div>
    </div>
  )
}

export default App
