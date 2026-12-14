# Reference-driven UI and city refresh — 2026-12-14

Implemented directly in the shared project.

- Light surfaces, soft paired shadows, pastel blue accents, larger text and rounded panels.
- Updated sidebar identity, focus indicators and reduced-motion CSS.
- Dashboard includes actual seven-day focus totals and recent transactions.
- Procedural neighborhood outside the buildable grid: tiled roofs, cream facades, windows, gardens, road markings and distant hills.
- Player Machiya buildings use the new house model. Scenic buildings do not modify saved city state, unlocks or resources.
- Grid appears only during placement. Lighting, camera, fog and shadow coverage adjusted.
- Default theme/daylight apply to new settings only. Existing user settings remain authoritative; use Light and Day in Settings to view the reference direction.

Validation: TypeScript/Vite production build passed; six existing Vitest tests passed; git diff --check passed. Browser preview visually inspected in light mode. Placing a house in browser-only test data changed energy 40→30 and coins 200→150 with a visible placed object. Desktop SQLite data was not used for that check.

Limitations: procedural 3D is a stylized interpretation, not the detailed anime artwork in the reference. No measured FPS claim. Current Vite bundle-size warning remains. Windows executable build is tracked separately from installer packaging; existing installers are not updated by --no-bundle.
