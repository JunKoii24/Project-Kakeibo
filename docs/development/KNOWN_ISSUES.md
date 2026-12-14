# Known issues

- ARCH-001 pending: first headless Orchestrator run returned no report because MCP permission could not be requested interactively. Exit code 0 did not mean task success.
- A second, read-only attempt was blocked by automatic approval review pending explicit user authorization to transmit AGENTS.md, docs/PRODUCT_REQUIREMENTS.md and docs/agent-tasks/TASK-ARCH-001.md to Google Antigravity. Do not retry until authorization is resolved.
- Visual Studio C++ Build Tools and WebView2 installers started; completion must be verified.
- Rustup installer reported success; toolchain verification pending.
- No app implementation/build/test has been accepted yet.
