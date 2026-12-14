# TASK ID: ARCH-001
TASK TITLE: Independent architecture review
OWNER: Antigravity Orchestrator
OBJECTIVE: Critique the product architecture and identify a practical implementation sequence.
PROJECT CONTEXT: Read docs/PRODUCT_REQUIREMENTS.md and AGENTS.md. Empty Windows desktop project; Tauri 2 React TypeScript Rust SQLite required.
DEPENDENCIES: None.
ALLOWED FILES: docs/reports/ANTIGRAVITY_ARCHITECTURE.md
RESTRICTED FILES: All other paths; do not install software or modify configuration.
TECHNICAL REQUIREMENTS: Decompose UI, planner, 3D and assets into specialist tasks using supported orchestration. Address typed IPC, integer finance invariants, timer sleep/crash recovery, exactly-once rewards, SQLite migrations/backup, recurring event timezone semantics, offline privacy, eight chapters, accessible UI and GPU budgeting. Propose shared interfaces before parallel implementation. State capabilities actually used.
ACCEPTANCE CRITERIA: Concrete architecture, risks, dependencies and acceptance gates; identify missing decisions; no claims of implemented features.
EXPECTED DELIVERABLES: Written independent report in allowed path.
TEST REQUIREMENTS: Review only; distinguish proposals from verified evidence.
