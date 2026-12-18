# FlowForge

**Design. Validate. Execute. Debug.**

FlowForge is an open-source, developer-focused visual workflow engineering platform for designing, validating, and executing node-based workflows.

It brings workflow development and software engineering practices together, with an emphasis on predictable execution, structural validation, and maintainable domain logic.

## Why FlowForge?

As workflows grow more complex, understanding their structure, validating their configuration, and reasoning about their execution becomes increasingly difficult.

FlowForge aims to make these processes more structured and transparent by combining visual workflow development with engineering principles.

Rather than focusing only on building workflows, FlowForge is designed around the entire workflow engineering process.

## Project Status

FlowForge is under active development.

The core workflow domain, validation engine, local execution engine, graph operations, and visual editor foundation have been implemented.

The project has completed Phase 5 — React Flow Integration and Editor Foundation.

The next development phase focuses on editor state management and custom node capabilities.

## Current Features

### Workflow Domain and Validation

- **Workflow Domain Models:** Typed models for workflows, nodes, edges, actions, and conditions.
- **Workflow Validation:** Detect structural issues, including missing or multiple start nodes, missing end nodes, invalid or duplicate connections, cycles, unreachable nodes, and invalid node relationships.
- **Node Configuration Validation:** Validate action and condition configurations, including required values and conditional branches.

### Workflow Execution

- **Workflow Execution Engine:** Execute valid workflows locally without external services.
- **Action Execution:** Support Set Variable, Increment Number, and Append Text operations.
- **Conditional Branching:** Evaluate Equal, Greater Than, and Contains conditions with True/False branch selection.
- **Execution Statuses:** Track node execution states, including `pending`, `success`, `skipped`, and `failed`.
- **Execution Logs:** Generate structured logs for workflow execution.
- **Execution Trace:** Capture an ordered, node-by-node execution history, including execution status, variable contexts before and after each node, selected condition branches, and execution errors.
- **Error Handling:** Stop execution immediately when an execution error occurs.

### Graph Operations

- **Node Management:** Manage workflow nodes through reusable domain operations.
- **Edge Management:** Connect and disconnect workflow nodes.
- **Node Position Updates:** Update node positions through domain operations.
- **Connected Edge Cleanup:** Automatically remove associated edges when a node is deleted.
- **Immutable Updates:** Apply graph changes without mutating the original workflow.

### Visual Workflow Editor

- **React Flow Integration:** Render workflows through a controlled, interactive canvas.
- **Domain–Canvas Adapters:** Convert domain nodes and edges to and from React Flow representations.
- **Custom Node Renderers:** Display Start, Action, Condition, and End nodes with dedicated visual components.
- **Node Connections:** Connect workflow nodes through their supported handles.
- **Conditional Handles:** Represent True/False branches through dedicated connection handles.
- **Connection Validation:** Prevent unsupported connections at the canvas level while keeping domain validation authoritative.
- **Node Positioning:** Move nodes interactively within the canvas.
- **Selection Management:** Select nodes and edges within the editor.
- **Graph Deletion:** Remove nodes and edges through integrated domain operations.

### Development and Quality

- **Automated Testing:** Cover domain logic, validation, execution, graph operations, adapters, and editor interactions.
- **Adapter Round-Trip Testing:** Verify data consistency when converting between domain and canvas representations.
- **Automated Quality Checks:** Run formatting, linting, type checking, tests, and production builds through the project quality pipeline.

> The workflow validation and execution engines currently operate at the domain level. The visual editor foundation is implemented, while interactive configuration and execution debugging interfaces remain under development.

## Planned Features

- **Editor State Management:** Centralize workflow and editor state using Zustand.
- **Node Palette:** Add new workflow nodes through the visual editor.
- **Custom Node Enhancements:** Extend node presentation and editor interactions.
- **Node Configuration UI:** Configure actions, conditions, and workflow inputs through an inspector.
- **Visual Validation Feedback:** Display workflow validation issues within the editor.
- **Execution Controls:** Run workflows directly from the visual editor.
- **Execution Debugging UI:** Inspect execution results, node statuses, logs, and variable values visually.
- **Local Persistence:** Save and restore workflows using browser storage.

## Architecture

FlowForge separates core workflow logic from visual editor implementation.

- **Domain Layer:** Contains workflow models, validation rules, execution logic, and graph operations.
- **Adapter Layer:** Translates between domain models and React Flow representations.
- **Presentation Layer:** Provides the workflow editor, interactive canvas, and custom node renderers.

The workflow domain remains the source of truth for workflow structure and behavior.

React Flow is responsible for visual representation and canvas interactions rather than core workflow business logic.

## Engineering Principles

FlowForge is being developed with an emphasis on:

- Separation of domain logic from presentation concerns.
- Strict TypeScript and explicit domain models.
- Predictable workflow validation and execution.
- Immutable domain operations.
- Explicit boundaries between domain and rendering models.
- Testable, maintainable, and reusable code.
- Incremental development with focused changes.
- Automated quality checks.

The core workflow logic is designed to remain independent of React and React Flow.

## Tech Stack

| Technology            | Version | Purpose                       |
| --------------------- | ------- | ----------------------------- |
| React                 | 18.3    | UI                            |
| TypeScript            | 6.0     | Type safety                   |
| React Flow            | 13.1    | Visual workflow canvas        |
| Vite                  | 8.4     | Development and build tooling |
| Vitest                | 5.1     | Automated testing             |
| React Testing Library | 16.3    | Component testing             |
| ESLint                | 10      | Code analysis                 |
| Prettier              | 3       | Code formatting               |

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
git clone https://github.com/malih99/flowforge.git
cd flowforge
npm ci
```

### Start the development server

```bash
npm run dev
```

### Run tests

```bash
npm run test
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Generate test coverage

```bash
npm run test:coverage
```

### Run all quality checks

```bash
npm run check
```

### Build for production

```bash
npm run build
```

## Project Scope

The initial focus is a local-first workflow engineering experience.

The current scope does not include:

- Backend services or database integration.
- Remote workflow execution.
- Third-party integrations.
- Authentication or collaboration.
- Cloud synchronization.
- Workflow scheduling or analytics.

## Contributing

Contributions, suggestions, and discussions are welcome.

If you find a bug or have an idea for improvement, feel free to open an issue.

## License

This project is licensed under the terms of the [LICENSE](./LICENSE) file.
