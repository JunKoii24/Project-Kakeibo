import { create } from 'zustand';
import { api } from './api';
import { DEFAULT_SETTINGS } from './localBackend';
import { notifyUser } from './notifications';
import type {
  ActivePomodoro,
  AppSettings,
  Assignment,
  AssignmentInput,
  CalendarEvent,
  CalendarEventInput,
  Category,
  CityState,
  NavTab,
  PomodoroMode,
  PomodoroSessionRecord,
  SavingsGoal,
  SavingsGoalInput,
  Transaction,
  TransactionInput,
} from './types';
import {
  computeRemainingSeconds,
  getModeDurationMinutes,
  nextAutoMode,
} from '@/features/pomodoro/logic';

interface AppStore {
  initialized: boolean;
  activeTab: NavTab;
  settings: AppSettings;
  categories: Category[];
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  events: CalendarEvent[];
  assignments: Assignment[];
  activePomodoro: ActivePomodoro | null;
  pomodoroSessions: PomodoroSessionRecord[];
  remainingSeconds: number;
  cityState: CityState;

  init: () => Promise<void>;
  setActiveTab: (tab: NavTab) => void;
  updateSettings: (next: AppSettings) => Promise<void>;

  // Finance
  createTransaction: (input: TransactionInput) => Promise<void>;
  updateTransaction: (id: string, input: TransactionInput) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  createSavingsGoal: (input: SavingsGoalInput) => Promise<void>;
  updateSavingsGoal: (id: string, input: SavingsGoalInput) => Promise<void>;
  deleteSavingsGoal: (id: string) => Promise<void>;
  depositSavings: (id: string, amount: number) => Promise<void>;
  withdrawSavings: (id: string, amount: number) => Promise<void>;
  completeSavingsGoal: (id: string) => Promise<void>;

  // Planner
  createEvent: (input: CalendarEventInput) => Promise<void>;
  updateEvent: (id: string, input: CalendarEventInput) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  createAssignment: (input: AssignmentInput) => Promise<void>;
  updateAssignment: (id: string, input: AssignmentInput) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;

  // Pomodoro
  startPomodoro: (mode: PomodoroMode, customMinutes?: number, assignmentId?: string | null) => Promise<void>;
  startPomodoroForAssignment: (assignmentId: string) => Promise<void>;
  pausePomodoro: () => Promise<void>;
  resumePomodoro: () => Promise<void>;
  cancelPomodoro: () => Promise<void>;
  tickPomodoro: () => Promise<void>;

  // City
  placeBuilding: (input: {
    buildingType: string;
    gridX: number;
    gridZ: number;
    rotation: number;
    costEnergy: number;
    costCoins: number;
    footprintW: number;
    footprintD: number;
  }) => Promise<void>;
  moveBuilding: (input: {
    id: string;
    gridX: number;
    gridZ: number;
    rotation: number;
    footprintW: number;
    footprintD: number;
  }) => Promise<void>;
  upgradeBuilding: (input: {
    id: string;
    costEnergy: number;
    costCoins: number;
    maxLevel: number;
  }) => Promise<void>;
  removeBuilding: (id: string) => Promise<void>;
  completeChapter: (input: {
    chapter: number;
    rewardEnergy: number;
    rewardCoins: number;
    rewardXp: number;
  }) => Promise<void>;
}

const emptyCity: CityState = {
  energy: 40,
  coins: 200,
  xp: 0,
  currentChapter: 1,
  completedChapters: [],
  buildings: [],
};

let completingGuard = false;

export const useAppStore = create<AppStore>((set, get) => ({
  initialized: false,
  activeTab: 'overview',
  settings: DEFAULT_SETTINGS,
  categories: [],
  transactions: [],
  savingsGoals: [],
  events: [],
  assignments: [],
  activePomodoro: null,
  pomodoroSessions: [],
  remainingSeconds: DEFAULT_SETTINGS.focusMinutes * 60,
  cityState: emptyCity,

  init: async () => {
    try {
      const [
        settings,
        categories,
        transactions,
        savingsGoals,
        events,
        assignments,
        activePomodoro,
        pomodoroSessions,
        cityState,
      ] = await Promise.all([
        api.getSettings(),
        api.listCategories(),
        api.listTransactions(),
        api.listSavingsGoals(),
        api.listEvents(),
        api.listAssignments(),
        api.getActivePomodoro(),
        api.listPomodoroSessions(),
        api.getCityState(),
      ]);

      set({
        initialized: true,
        settings,
        categories,
        transactions,
        savingsGoals,
        events,
        assignments,
        activePomodoro,
        pomodoroSessions,
        remainingSeconds: activePomodoro
          ? computeRemainingSeconds(activePomodoro)
          : settings.focusMinutes * 60,
        cityState,
      });

      // Immediately reconcile if session finished while app was closed
      if (activePomodoro) {
        await get().tickPomodoro();
      }
    } catch (err) {
      notifyUser('Lỗi khởi tạo dữ liệu', String(err), false);
      set({ initialized: true });
    }
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  updateSettings: async (next) => {
    const saved = await api.updateSettings(next);
    set({ settings: saved });
  },

  createTransaction: async (input) => {
    try {
      const created = await api.createTransaction(input);
      set((s) => ({ transactions: [created, ...s.transactions] }));
    } catch (err) {
      notifyUser('Không thể lưu giao dịch', String(err), false);
    }
  },

  updateTransaction: async (id, input) => {
    const updated = await api.updateTransaction(id, input);
    set((s) => ({
      transactions: s.transactions.map((t) => (t.id === id ? updated : t)),
    }));
  },

  deleteTransaction: async (id) => {
    await api.deleteTransaction(id);
    set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) }));
  },

  createSavingsGoal: async (input) => {
    const created = await api.createSavingsGoal(input);
    set((s) => ({ savingsGoals: [created, ...s.savingsGoals] }));
  },

  updateSavingsGoal: async (id, input) => {
    const updated = await api.updateSavingsGoal(id, input);
    set((s) => ({
      savingsGoals: s.savingsGoals.map((g) => (g.id === id ? updated : g)),
    }));
  },

  deleteSavingsGoal: async (id) => {
    await api.deleteSavingsGoal(id);
    set((s) => ({ savingsGoals: s.savingsGoals.filter((g) => g.id !== id) }));
  },

  depositSavings: async (id, amount) => {
    try {
      const updated = await api.depositSavings(id, amount);
      set((s) => ({
        savingsGoals: s.savingsGoals.map((g) => (g.id === id ? updated : g)),
      }));
    } catch (err) {
      notifyUser('Không thể nạp tiết kiệm', String(err), false);
    }
  },

  withdrawSavings: async (id, amount) => {
    try {
      const updated = await api.withdrawSavings(id, amount);
      set((s) => ({
        savingsGoals: s.savingsGoals.map((g) => (g.id === id ? updated : g)),
      }));
    } catch (err) {
      notifyUser('Không thể rút tiết kiệm', String(err), false);
    }
  },

  completeSavingsGoal: async (id) => {
    const updated = await api.completeSavingsGoal(id);
    set((s) => ({
      savingsGoals: s.savingsGoals.map((g) => (g.id === id ? updated : g)),
    }));
  },

  createEvent: async (input) => {
    const ev = await api.createEvent(input);
    set((s) => ({ events: [...s.events, ev] }));
  },

  updateEvent: async (id, input) => {
    const ev = await api.updateEvent(id, input);
    set((s) => ({ events: s.events.map((e) => (e.id === id ? ev : e)) }));
  },

  deleteEvent: async (id) => {
    await api.deleteEvent(id);
    set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
  },

  createAssignment: async (input) => {
    const item = await api.createAssignment(input);
    set((s) => ({ assignments: [...s.assignments, item] }));
  },

  updateAssignment: async (id, input) => {
    const item = await api.updateAssignment(id, input);
    set((s) => ({ assignments: s.assignments.map((a) => (a.id === id ? item : a)) }));
  },

  deleteAssignment: async (id) => {
    await api.deleteAssignment(id);
    set((s) => ({ assignments: s.assignments.filter((a) => a.id !== id) }));
  },

  startPomodoro: async (mode, customMinutes, assignmentId = null) => {
    const { settings } = get();
    const durationMinutes = getModeDurationMinutes(mode, settings, customMinutes);
    const active: ActivePomodoro = {
      sessionId:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      mode,
      durationMinutes,
      startedAtMs: Date.now(),
      accumulatedPausedMs: 0,
      pausedAtMs: null,
      status: 'running',
      linkedAssignmentId: assignmentId,
    };
    await api.saveActivePomodoro(active);
    set({
      activePomodoro: active,
      remainingSeconds: durationMinutes * 60,
    });
  },

  startPomodoroForAssignment: async (assignmentId) => {
    await get().startPomodoro('focus', undefined, assignmentId);
    set({ activeTab: 'city' });
  },

  pausePomodoro: async () => {
    const { activePomodoro } = get();
    if (!activePomodoro || activePomodoro.status !== 'running') return;
    const updated: ActivePomodoro = {
      ...activePomodoro,
      status: 'paused',
      pausedAtMs: Date.now(),
    };
    await api.saveActivePomodoro(updated);
    set({
      activePomodoro: updated,
      remainingSeconds: computeRemainingSeconds(updated),
    });
  },

  resumePomodoro: async () => {
    const { activePomodoro } = get();
    if (!activePomodoro || activePomodoro.status !== 'paused' || activePomodoro.pausedAtMs === null) {
      return;
    }
    const pausedDelta = Math.max(0, Date.now() - activePomodoro.pausedAtMs);
    const updated: ActivePomodoro = {
      ...activePomodoro,
      status: 'running',
      accumulatedPausedMs: activePomodoro.accumulatedPausedMs + pausedDelta,
      pausedAtMs: null,
    };
    await api.saveActivePomodoro(updated);
    set({
      activePomodoro: updated,
      remainingSeconds: computeRemainingSeconds(updated),
    });
  },

  cancelPomodoro: async () => {
    await api.clearActivePomodoro();
    const { settings } = get();
    set({
      activePomodoro: null,
      remainingSeconds: settings.focusMinutes * 60,
    });
  },

  tickPomodoro: async () => {
    const { activePomodoro, settings } = get();
    if (!activePomodoro) return;
    const rem = computeRemainingSeconds(activePomodoro);
    set({ remainingSeconds: rem });

    if (activePomodoro.status === 'running' && rem <= 0 && !completingGuard) {
      completingGuard = true;
      try {
        const res = await api.completePomodoroSession({
          sessionId: activePomodoro.sessionId,
          mode: activePomodoro.mode,
          durationMinutes: activePomodoro.durationMinutes,
          linkedAssignmentId: activePomodoro.linkedAssignmentId,
        });

        const [sessions, assignments] = await Promise.all([
          api.listPomodoroSessions(),
          api.listAssignments(),
        ]);

        set({
          activePomodoro: null,
          cityState: res.cityState,
          pomodoroSessions: sessions,
          assignments,
          remainingSeconds: settings.focusMinutes * 60,
        });

        if (res.rewarded) {
          await notifyUser(
            'Hoàn thành phiên tập trung!',
            `+${res.energyEarned} Energy · +${res.coinsEarned} Kogane Coins · +${res.xpEarned} XP`,
            settings.notificationsEnabled,
          );
        } else {
          await notifyUser(
            'Hết giờ nghỉ!',
            'Sẵn sàng cho phiên tập trung tiếp theo.',
            settings.notificationsEnabled,
          );
        }

        if (settings.autoSwitchPomodoro) {
          const nextMode = nextAutoMode(activePomodoro.mode);
          await get().startPomodoro(nextMode, undefined, null);
        }
      } finally {
        completingGuard = false;
      }
    }
  },

  placeBuilding: async (input) => {
    try {
      const next = await api.placeBuilding(input);
      set({ cityState: next });
    } catch (err) {
      notifyUser('Không thể đặt công trình', String(err), false);
    }
  },

  moveBuilding: async (input) => {
    try {
      const next = await api.moveBuilding(input);
      set({ cityState: next });
    } catch (err) {
      notifyUser('Không thể di chuyển công trình', String(err), false);
    }
  },

  upgradeBuilding: async (input) => {
    try {
      const next = await api.upgradeBuilding(input);
      set({ cityState: next });
    } catch (err) {
      notifyUser('Không thể nâng cấp', String(err), false);
    }
  },

  removeBuilding: async (id) => {
    const next = await api.removeBuilding(id);
    set({ cityState: next });
  },

  completeChapter: async (input) => {
    const next = await api.completeChapter(input);
    set({ cityState: next });
    await notifyUser(
      `Hoàn thành Chapter ${input.chapter}!`,
      `Nhận +${input.rewardEnergy} Energy · +${input.rewardCoins} Coins · +${input.rewardXp} XP`,
      get().settings.notificationsEnabled,
    );
  },
}));
