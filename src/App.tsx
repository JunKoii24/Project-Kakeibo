import React, { useEffect, useRef } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import { Sidebar } from '@/design-system/Sidebar';
import { ToastContainer } from '@/design-system/components';
import { EASE_OUT } from '@/design-system/motion';
import { useAppStore } from '@/core/store';
import { notifyUser } from '@/core/notifications';
import { POMODORO_MODE_LABELS } from '@/features/pomodoro/logic';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { FinancePage } from '@/features/finance/FinancePage';
import { PlannerPage } from '@/features/planner/PlannerPage';
import { FocusCityPage } from '@/features/city/FocusCityPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

export const App: React.FC = () => {
  const {
    initialized,
    activeTab,
    setActiveTab,
    settings,
    events,
    activePomodoro,
    remainingSeconds,
    init,
    tickPomodoro,
  } = useAppStore();

  const firedRemindersRef = useRef<Set<string>>(new Set());
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    void init();
  }, [init]);

  // Apply Light / Dark / System theme to document root
  useEffect(() => {
    const apply = () => {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark =
        settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', isDark);
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [settings.theme]);

  // Wall-clock Pomodoro ticker (runs continuously even when on other pages)
  useEffect(() => {
    if (!activePomodoro || activePomodoro.status !== 'running') return;
    const id = window.setInterval(() => {
      void tickPomodoro();
    }, 1000);
    return () => window.clearInterval(id);
  }, [activePomodoro, tickPomodoro]);

  // Upcoming calendar event reminder watcher
  useEffect(() => {
    const checkReminders = () => {
      const now = Date.now();
      for (const ev of events) {
        if (ev.reminderMinutes <= 0) continue;
        const startMs = new Date(ev.start).getTime();
        if (Number.isNaN(startMs)) continue;
        const triggerMs = startMs - ev.reminderMinutes * 60_000;
        const key = `${ev.id}::${ev.start}`;
        if (now >= triggerMs && now < startMs && !firedRemindersRef.current.has(key)) {
          firedRemindersRef.current.add(key);
          void notifyUser(
            `Nhắc nhở: ${ev.title}`,
            `Bắt đầu trong ${ev.reminderMinutes} phút`,
            settings.notificationsEnabled,
          );
        }
      }
    };
    checkReminders();
    const id = window.setInterval(checkReminders, 30_000);
    return () => window.clearInterval(id);
  }, [events, settings.notificationsEnabled]);

  if (!initialized) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[var(--bg-app)] text-sm text-[var(--text-secondary)]">
        Đang khởi tạo Project Kakeibo...
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell h-screen w-screen flex overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)]">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          pomodoroRunning={Boolean(activePomodoro)}
          pomodoroRemainingSec={remainingSeconds}
          pomodoroModeLabel={
            activePomodoro ? POMODORO_MODE_LABELS[activePomodoro.mode] : 'Focus'
          }
        />

        <main className="app-content flex-1 min-w-0 overflow-y-auto p-5">
          {activeTab === 'city' ? (
            <FocusCityPage isVisible={activeTab === 'city'} />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: shouldReduceMotion ? 0.08 : 0.18, ease: EASE_OUT }}
              >
                {activeTab === 'overview' && <DashboardPage />}
                {activeTab === 'finance' && <FinancePage />}
                {activeTab === 'planner' && <PlannerPage />}
                {activeTab === 'settings' && <SettingsPage />}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        <ToastContainer />
      </div>
    </MotionConfig>
  );
};

export default App;
