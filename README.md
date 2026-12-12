# FlowForge

**A developer-focused visual workflow engineering platform.**

FlowForge is an open-source project I'm building to explore a better way of designing, validating, and testing workflows.

The idea is to combine a visual workflow editor with some of the engineering practices we already use when building software: validation, testing, debugging, and understanding how things work internally.

Rather than being just another drag-and-drop workflow builder, I want FlowForge to focus on making workflows easier to reason about, maintain, and debug.

## Why FlowForge?

As workflows become more complex, it's not always easy to understand how different steps are connected, whether the configuration is valid, or what happens when a workflow runs.

FlowForge aims to address these problems by bringing workflow design and engineering practices closer together.

The project is being developed incrementally, starting with the core domain logic before moving towards the visual editor and execution capabilities.

## Current Features

The project is still under active development. Here's what's currently in place:

- **Workflow Domain Model:** Core models for representing workflow nodes and connections.
- **Workflow Validation:** Detects structural issues such as missing start or end nodes, invalid connections, unreachable nodes, cycles, and configuration errors.
- **Node Configuration Validation:** Checks whether individual nodes have valid configurations.
- **Automated Tests:** Unit tests covering workflow validation and related domain logic.
- **Continuous Integration:** GitHub Actions workflow for running project quality checks.

## Planned Features

These are the main areas I plan to work on as the project evolves:

- **Visual Workflow Editor:** Create, connect, move, and manage workflow nodes through an interactive canvas.
- **Node Configuration:** Configure different node types, including actions and conditions.
- **Execution Engine:** Simulate workflow execution locally without depending on external services.
- **Execution Logs:** Inspect execution steps, results, and node states.
- **Scenario Testing:** Test workflows with different inputs and expected outcomes.
- **Local Persistence:** Save and restore workflows using browser storage.

## Tech Stack

The current project foundation is built with:

- React 18
- TypeScript
- Vite
- ESLint
- Prettier
- Vitest
- React Testing Library

The focus is on keeping the codebase type-safe, testable, and easy to maintain as the project grows.

## Project Structure

FlowForge is being developed with a separation between domain logic and the UI.

The goal is to keep workflow-related rules and operations independent of the visual editor, so they can be tested and maintained without depending on UI components.

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
git clone https://github.com/malih99/flowforge.git
cd flowforge
npm install
```

### Start the development server

```bash
npm run dev
```

### Run tests

```bash
npm run test
```

### Run all quality checks

```bash
npm run check
```

## Development

I'm building FlowForge incrementally, with an emphasis on:

- Keeping domain logic independent of the UI.
- Using TypeScript to catch potential issues early.
- Writing tests for important workflow behavior.
- Keeping changes small and focused.
- Maintaining a codebase that's easy to understand and extend.

## Roadmap

The development is planned in a few stages:

1. **Core Workflow Logic:** Build and validate the workflow domain model.
2. **Visual Editor:** Implement the interactive canvas and node management.
3. **Execution Engine:** Add local workflow simulation and execution tracking.
4. **Testing & Debugging:** Introduce scenario testing, execution logs, and debugging tools.
5. **Persistence:** Support saving and restoring workflows locally.

This roadmap may evolve as the project develops.

## License

This project is licensed under the terms of the [LICENSE](./LICENSE) file.
