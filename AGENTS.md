# AGENTS.md — Project Kakeibo (Kogane)

## Project Overview
Desktop Windows application built with **Tauri 2 + React 18 + TypeScript + Rust + SQLite + Three.js (R3F/Drei)**.
Core modules:
1. **Finance**: Kakeibo budgeting (Total Assets, Available Money, Savings Goals, Quick Entry).
2. **Planner**: FullCalendar schedule + Assignment Tracker (auto-projected deadlines + Pomodoro link).
3. **Focus City**: Wall-clock Pomodoro Engine + 8-Chapter Cozy Japanese 3D City Builder.

## Architecture Rules
- Keep business/domain logic pure in `src/features/<feature>/logic.ts` and `src-tauri/src/<module>.rs`.
- Store currency as integer VND (`i64` in Rust, `number` in TS). Never treat savings transfers as expenses.
- Pomodoro rewards must remain idempotent via `focus_rewards(session_id UNIQUE)` in SQLite.
- Graphics must remain optimized for integrated GPUs (`Low/Medium/High`, pause rendering off-tab).

## Commands
- `npm test` — Run Vitest unit tests
- `npm run build` — Run TypeScript check + Vite production build
- `cargo test --offline` (in `src-tauri/`) — Run Rust SQLite domain tests
- `npm run tauri build` — Build Windows desktop binary and NSIS/MSI installers
