# PROJECT_STATE.md

- **Trạng thái:** Hoàn thiện phiên bản v1.0.0 (đầy đủ 8 Phases).
- **Backend Rust + SQLite:** Đã kiểm chứng qua `cargo test --offline` (3/3 tests pass: Finance invariants, Pomodoro idempotent reward, City placement & chapter progression).
- **Frontend React + TypeScript + Three.js:** Đã kiểm chứng qua `npm test` (6/6 Vitest tests pass) và `npm run build` (TypeScript + Vite production bundle).
- **Quyết định kỹ thuật đáng chú ý:**
  - Dùng React 18.3.1 + `@react-three/fiber@^8` + `@react-three/drei@^9` để đảm bảo tương thích peer dependencies ổn định.
  - Sao lưu SQLite dùng `VACUUM INTO` đảm bảo snapshot nguyên vẹn mà không cần thêm feature flag ngoài.
  - Đồ họa 3D dùng procedural cel-shaded Three.js (`MeshToonMaterial` + `InstancedMesh`) hoạt động mượt ngay trên GPU tích hợp, kèm script `scripts/blender/export_buildings.py` sẵn sàng mở rộng pipeline GLB.
