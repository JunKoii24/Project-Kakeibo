import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Download, FileSpreadsheet, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { Button, Input, Panel, Select } from '@/design-system/components';
import {
  SegmentedControl,
  bentoContainerVariants,
  bentoItemVariants,
} from '@/design-system/motion';
import { api, isTauriRuntime } from '@/core/api';
import { notifyUser } from '@/core/notifications';
import { useAppStore } from '@/core/store';
import type { AppSettings, GraphicsQuality, ThemeMode, TimeOfDay } from '@/core/types';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, init } = useAppStore();
  const shouldReduceMotion = useReducedMotion();
  const [form, setForm] = useState<AppSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(form);
      await notifyUser('Đã lưu cài đặt', 'Các thay đổi đã được áp dụng.', form.notificationsEnabled);
    } finally {
      setSaving(false);
    }
  };

  const handleBackupDb = async () => {
    if (!isTauriRuntime()) {
      const data = localStorage.getItem('kakeibo_local_db_v1') ?? '{}';
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kakeibo-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }
    const { save } = await import('@tauri-apps/plugin-dialog');
    const path = await save({
      defaultPath: `kakeibo-backup-${new Date().toISOString().slice(0, 10)}.db`,
      filters: [{ name: 'SQLite Database', extensions: ['db'] }],
    });
    if (!path) return;
    await api.backupDatabase(path);
    await notifyUser('Sao lưu thành công', `Đã lưu bản sao tại ${path}`, settings.notificationsEnabled);
  };

  const handleRestoreDb = async () => {
    if (!isTauriRuntime()) {
      notifyUser('Chế độ trình duyệt', 'Tính năng khôi phục SQLite dùng trong ứng dụng Desktop.', false);
      return;
    }
    const { open } = await import('@tauri-apps/plugin-dialog');
    const selected = await open({
      multiple: false,
      filters: [{ name: 'SQLite Database', extensions: ['db'] }],
    });
    if (!selected || Array.isArray(selected)) return;
    await api.restoreDatabase(selected);
    await init();
    await notifyUser('Khôi phục thành công', 'Dữ liệu SQLite đã được nạp lại.', settings.notificationsEnabled);
  };

  const handleExportCsv = async () => {
    if (!isTauriRuntime()) {
      notifyUser('Chế độ trình duyệt', 'Xuất CSV trực tiếp khả dụng trong ứng dụng Desktop.', false);
      return;
    }
    const { save } = await import('@tauri-apps/plugin-dialog');
    const path = await save({
      defaultPath: `kakeibo-finance-${new Date().toISOString().slice(0, 10)}.csv`,
      filters: [{ name: 'CSV File', extensions: ['csv'] }],
    });
    if (!path) return;
    await api.exportFinanceCsv(path);
    await notifyUser('Xuất CSV thành công', `Đã lưu bảng thu chi tại ${path}`, settings.notificationsEnabled);
  };

  return (
    <motion.div
      variants={shouldReduceMotion ? undefined : bentoContainerVariants}
      initial={shouldReduceMotion ? false : 'hidden'}
      animate="visible"
      className="space-y-6 max-w-4xl"
    >
      <motion.div variants={shouldReduceMotion ? undefined : bentoItemVariants}>
        <h1 className="text-xl font-semibold tracking-tight">Cài đặt hệ thống</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          Giao diện, thông số Pomodoro, đồ họa Focus City và sao lưu dữ liệu SQLite
        </p>
      </motion.div>

      <form onSubmit={handleSave} className="space-y-5">
        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">Giao diện & Tài chính</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="block text-xs text-[var(--text-secondary)]">Chủ đề hiển thị</label>
              <SegmentedControl<ThemeMode>
                layoutId="settings-theme-tab"
                options={[
                  { id: 'system', label: 'Hệ thống' },
                  { id: 'light', label: 'Sáng' },
                  { id: 'dark', label: 'Tối' },
                ]}
                value={form.theme}
                onChange={(theme) => setForm({ ...form, theme })}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Số dư ban đầu (VND)</label>
              <Input
                className="mt-1"
                type="number"
                value={form.initialBalance}
                onChange={(e) => setForm({ ...form, initialBalance: Number(e.target.value) })}
              />
            </div>
          </div>
        </Panel>

        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">Pomodoro & Phần thưởng Focus City</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Focus (phút)</label>
              <Input
                className="mt-1"
                type="number"
                min={1}
                value={form.focusMinutes}
                onChange={(e) => setForm({ ...form, focusMinutes: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Nghỉ ngắn (phút)</label>
              <Input
                className="mt-1"
                type="number"
                min={1}
                value={form.shortBreakMinutes}
                onChange={(e) => setForm({ ...form, shortBreakMinutes: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Nghỉ dài (phút)</label>
              <Input
                className="mt-1"
                type="number"
                min={1}
                value={form.longBreakMinutes}
                onChange={(e) => setForm({ ...form, longBreakMinutes: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Deep Focus (phút)</label>
              <Input
                className="mt-1"
                type="number"
                min={1}
                value={form.deepFocusMinutes}
                onChange={(e) => setForm({ ...form, deepFocusMinutes: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Energy / phút</label>
              <Input
                className="mt-1"
                type="number"
                min={0}
                value={form.rewardEnergyPerMin}
                onChange={(e) => setForm({ ...form, rewardEnergyPerMin: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Kogane Coins / phút</label>
              <Input
                className="mt-1"
                type="number"
                min={0}
                value={form.rewardCoinsPerMin}
                onChange={(e) => setForm({ ...form, rewardCoinsPerMin: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">City XP / phút</label>
              <Input
                className="mt-1"
                type="number"
                min={0}
                value={form.rewardXpPerMin}
                onChange={(e) => setForm({ ...form, rewardXpPerMin: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-1 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.autoSwitchPomodoro}
                onChange={(e) => setForm({ ...form, autoSwitchPomodoro: e.target.checked })}
              />
              Tự động chuyển sang phiên nghỉ / tập trung
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.lockCityDuringFocus}
                onChange={(e) => setForm({ ...form, lockCityDuringFocus: e.target.checked })}
              />
              Khóa xây dựng thành phố trong giờ Focus
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.notificationsEnabled}
                onChange={(e) => setForm({ ...form, notificationsEnabled: e.target.checked })}
              />
              Bật thông báo Windows
            </label>
          </div>
        </Panel>

        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">Hiệu năng & Môi trường 3D</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Chất lượng đồ họa</label>
              <Select
                className="mt-1"
                value={form.graphicsQuality}
                onChange={(e) =>
                  setForm({ ...form, graphicsQuality: e.target.value as GraphicsQuality })
                }
              >
                <option value="low">Low (Tiết kiệm GPU)</option>
                <option value="medium">Medium (Cân bằng)</option>
                <option value="high">High (Chi tiết tối đa)</option>
              </Select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Giới hạn FPS</label>
              <Select
                className="mt-1"
                value={form.fpsLimit}
                onChange={(e) => setForm({ ...form, fpsLimit: Number(e.target.value) as 30 | 60 })}
              >
                <option value={30}>30 FPS</option>
                <option value={60}>60 FPS</option>
              </Select>
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)]">Chu kỳ ánh sáng</label>
              <Select
                className="mt-1"
                value={form.timeOfDay}
                onChange={(e) => setForm({ ...form, timeOfDay: e.target.value as TimeOfDay })}
              >
                <option value="auto">Tự động theo giờ thực</option>
                <option value="day">Ban ngày (Tươi sáng)</option>
                <option value="sunset">Hoàng hôn (Ấm áp)</option>
                <option value="night">Ban đêm (Đèn lồng)</option>
              </Select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.ambientEffectsEnabled}
              onChange={(e) => setForm({ ...form, ambientEffectsEnabled: e.target.checked })}
            />
            Bật hiệu ứng mây, hoa anh đào rơi và phương tiện di chuyển
          </label>
        </Panel>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" disabled={saving}>
            <Save className="w-4 h-4" /> Lưu cài đặt
          </Button>
        </div>
      </form>

      {/* Data Backup / Restore / CSV */}
      <Panel className="space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-income" /> Dữ liệu SQLite Offline-first
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Toàn bộ dữ liệu được lưu cục bộ bằng SQLite với WAL & transaction. Bạn có thể sao lưu, khôi phục hoặc xuất báo cáo CSV bất cứ lúc nào.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Button variant="secondary" onClick={handleBackupDb}>
            <Download className="w-4 h-4" /> Sao lưu Database (.db)
          </Button>
          <Button variant="secondary" onClick={handleRestoreDb}>
            <RotateCcw className="w-4 h-4" /> Khôi phục Database
          </Button>
          <Button variant="secondary" onClick={handleExportCsv}>
            <FileSpreadsheet className="w-4 h-4" /> Xuất thu chi CSV
          </Button>
        </div>
      </Panel>
    </motion.div>
  );
};
