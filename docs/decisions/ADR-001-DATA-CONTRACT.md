# ADR-001 — Data and IPC contract (draft)

Status: proposed, awaiting ARCH-001 review. Codex owns the contract; Antigravity implements UI against it after acceptance.

## Rules

All IPC command inputs are validated in Rust and return `{ code, message, details? }` on failure. Success results are typed DTOs with stable IDs and revision numbers. UI refreshes affected query snapshots after successful mutations. No optimistic finance or reward totals.

VND travels over IPC as decimal integer strings (`"25000"`) to preserve full signed 64-bit range. Rust parses to `i64`, rejects overflow and invalid syntax; React formats with `Intl.NumberFormat('vi-VN')`. The UI should not perform authoritative money arithmetic. Timestamps use RFC 3339 UTC strings, all-day dates use `YYYY-MM-DD`, recurrence carries an IANA time zone. IDs are UUID strings unless a migration demonstrates a better choice.

## Initial commands

| Area | Queries | Mutations |
| --- | --- | --- |
| System | `get_app_settings`, `get_database_status` | `update_app_settings`, `create_backup`, `restore_backup` |
| Finance | `get_finance_summary(period)`, `list_transactions(filter)`, `list_saving_goals` | `create_transaction`, `update_transaction`, `delete_transaction`, `create_saving_goal`, `update_saving_goal`, `transfer_savings` |
| Planner | `list_calendar_events(range)`, `list_assignments(filter)` | `create_event`, `update_event`, `delete_event`, `create_assignment`, `update_assignment`, `delete_assignment` |
| Focus | `get_focus_state`, `list_focus_sessions(range)` | `start_focus`, `pause_focus`, `resume_focus`, `stop_focus`, `complete_focus` |
| City | `get_city_state`, `list_building_definitions` | `place_building`, `move_building`, `upgrade_building` |

## Invariants

- Finance summary returns `total_balance`, `available_balance`, `total_savings`, `period_income`, `period_expense` as integer strings. Savings movement never creates an expense.
- Date filters affect period income/expense; balance and savings remain current snapshots unless an explicit `as_of` query is implemented.
- Every mutation that changes multiple records is a SQLite transaction. `transfer_savings` checks current available funds before depositing and goal balance before withdrawing.
- `complete_focus` is idempotent by session ID. The reward ledger has a unique `focus_session_id`; resource balance and reward insert share one transaction.
- Assignment deadlines are projected into the calendar query, with source type and source ID, so the UI can distinguish them from editable events.
- City placement is validated in the domain layer for footprint, occupancy, unlock and cost, and persisted atomically with resource deduction.

## UI obligations

Every query has loading, empty and recoverable error states. Saving actions disable duplicate submissions while the command is pending. Errors contain a user-facing Vietnamese message or a stable code that the UI maps to one. Currency signs and colors are redundant cues. Keyboard focus, visible focus rings and reduced motion are required.
