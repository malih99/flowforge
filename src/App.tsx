import './App.css'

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
          <section className="welcome-panel" aria-labelledby="welcome-title">
            <div className="welcome-kicker">
              <span className="welcome-kicker-line" aria-hidden="true" />
              WORKFLOW ENGINEERING
            </div>

            <h1 id="welcome-title">Build workflows with clarity.</h1>

            <p className="welcome-description">
              Design, validate, and simulate workflows in one developer-focused workspace.
            </p>

            <div className="capability-list" aria-label="Planned capabilities">
              <span>Visual design</span>
              <span>Validation</span>
              <span>Simulation</span>
            </div>
          </section>

          <footer className="workspace-footer">
            <span>FLOWFORGE</span>
            <span>LOCAL-FIRST WORKFLOW ENGINEERING</span>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default App
