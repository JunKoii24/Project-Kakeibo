import type { ActivePomodoro, AppSettings, PomodoroMode } from '@/core/types';

export const POMODORO_MODE_LABELS: Record<PomodoroMode, string> = {
  focus: 'Focus',
  short_break: 'Nghỉ ngắn',
  long_break: 'Nghỉ dài',
  deep_focus: 'Deep Focus',
  custom: 'Tùy chỉnh',
};

export function getModeDurationMinutes(
  mode: PomodoroMode,
  settings: AppSettings,
  customMinutes = 30,
): number {
  switch (mode) {
    case 'focus':
      return settings.focusMinutes;
    case 'short_break':
      return settings.shortBreakMinutes;
    case 'long_break':
      return settings.longBreakMinutes;
    case 'deep_focus':
      return settings.deepFocusMinutes;
    case 'custom':
      return Math.max(1, customMinutes);
  }
}

/**
 * Wall-clock remaining seconds calculation.
 * Immune to browser timer throttling, tab switches, window minimize, or Windows sleep/resume.
 */
export function computeRemainingSeconds(active: ActivePomodoro, nowMs = Date.now()): number {
  const totalMs = active.durationMinutes * 60 * 1000;
  const effectiveNow =
    active.status === 'paused' && active.pausedAtMs !== null ? active.pausedAtMs : nowMs;
  const elapsedMs = Math.max(0, effectiveNow - active.startedAtMs - active.accumulatedPausedMs);
  return Math.max(0, Math.ceil((totalMs - elapsedMs) / 1000));
}

export function isPomodoroCompleted(active: ActivePomodoro, nowMs = Date.now()): boolean {
  return active.status === 'running' && computeRemainingSeconds(active, nowMs) <= 0;
}

export function nextAutoMode(current: PomodoroMode): PomodoroMode {
  if (current === 'focus' || current === 'deep_focus' || current === 'custom') {
    return 'short_break';
  }
  return 'focus';
}
