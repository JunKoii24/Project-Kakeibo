import { localBackend } from './localBackend';
import type {
  ActivePomodoro,
  AppSettings,
  Assignment,
  AssignmentInput,
  CalendarEvent,
  CalendarEventInput,
  Category,
  CityState,
  CompletePomodoroInput,
  CompletePomodoroResult,
  PomodoroSessionRecord,
  SavingsGoal,
  SavingsGoalInput,
  Transaction,
  TransactionInput,
} from './types';

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

async function tauriInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const { invoke } = await import('@tauri-apps/api/core');
  return invoke<T>(cmd, args);
}

export const api = {
  // Finance
  listCategories: (): Promise<Category[]> =>
    isTauriRuntime() ? tauriInvoke('list_categories') : localBackend.listCategories(),
  listTransactions: (): Promise<Transaction[]> =>
    isTauriRuntime() ? tauriInvoke('list_transactions') : localBackend.listTransactions(),
  createTransaction: (input: TransactionInput): Promise<Transaction> =>
    isTauriRuntime() ? tauriInvoke('create_transaction', { input }) : localBackend.createTransaction(input),
  updateTransaction: (id: string, input: TransactionInput): Promise<Transaction> =>
    isTauriRuntime() ? tauriInvoke('update_transaction', { id, input }) : localBackend.updateTransaction(id, input),
  deleteTransaction: (id: string): Promise<void> =>
    isTauriRuntime() ? tauriInvoke('delete_transaction', { id }) : localBackend.deleteTransaction(id),

  listSavingsGoals: (): Promise<SavingsGoal[]> =>
    isTauriRuntime() ? tauriInvoke('list_savings_goals') : localBackend.listSavingsGoals(),
  createSavingsGoal: (input: SavingsGoalInput): Promise<SavingsGoal> =>
    isTauriRuntime() ? tauriInvoke('create_savings_goal', { input }) : localBackend.createSavingsGoal(input),
  updateSavingsGoal: (id: string, input: SavingsGoalInput): Promise<SavingsGoal> =>
    isTauriRuntime() ? tauriInvoke('update_savings_goal', { id, input }) : localBackend.updateSavingsGoal(id, input),
  deleteSavingsGoal: (id: string): Promise<void> =>
    isTauriRuntime() ? tauriInvoke('delete_savings_goal', { id }) : localBackend.deleteSavingsGoal(id),
  depositSavings: (id: string, amount: number): Promise<SavingsGoal> =>
    isTauriRuntime() ? tauriInvoke('deposit_savings', { id, amount }) : localBackend.depositSavings(id, amount),
  withdrawSavings: (id: string, amount: number): Promise<SavingsGoal> =>
    isTauriRuntime() ? tauriInvoke('withdraw_savings', { id, amount }) : localBackend.withdrawSavings(id, amount),
  completeSavingsGoal: (id: string): Promise<SavingsGoal> =>
    isTauriRuntime() ? tauriInvoke('complete_savings_goal', { id }) : localBackend.completeSavingsGoal(id),

  // Planner
  listEvents: (): Promise<CalendarEvent[]> =>
    isTauriRuntime() ? tauriInvoke('list_events') : localBackend.listEvents(),
  createEvent: (input: CalendarEventInput): Promise<CalendarEvent> =>
    isTauriRuntime() ? tauriInvoke('create_event', { input }) : localBackend.createEvent(input),
  updateEvent: (id: string, input: CalendarEventInput): Promise<CalendarEvent> =>
    isTauriRuntime() ? tauriInvoke('update_event', { id, input }) : localBackend.updateEvent(id, input),
  deleteEvent: (id: string): Promise<void> =>
    isTauriRuntime() ? tauriInvoke('delete_event', { id }) : localBackend.deleteEvent(id),

  listAssignments: (): Promise<Assignment[]> =>
    isTauriRuntime() ? tauriInvoke('list_assignments') : localBackend.listAssignments(),
  createAssignment: (input: AssignmentInput): Promise<Assignment> =>
    isTauriRuntime() ? tauriInvoke('create_assignment', { input }) : localBackend.createAssignment(input),
  updateAssignment: (id: string, input: AssignmentInput): Promise<Assignment> =>
    isTauriRuntime() ? tauriInvoke('update_assignment', { id, input }) : localBackend.updateAssignment(id, input),
  deleteAssignment: (id: string): Promise<void> =>
    isTauriRuntime() ? tauriInvoke('delete_assignment', { id }) : localBackend.deleteAssignment(id),

  // Pomodoro
  getActivePomodoro: (): Promise<ActivePomodoro | null> =>
    isTauriRuntime() ? tauriInvoke('get_active_pomodoro') : localBackend.getActivePomodoro(),
  saveActivePomodoro: (active: ActivePomodoro): Promise<void> =>
    isTauriRuntime() ? tauriInvoke('save_active_pomodoro', { active }) : localBackend.saveActivePomodoro(active),
  clearActivePomodoro: (): Promise<void> =>
    isTauriRuntime() ? tauriInvoke('clear_active_pomodoro') : localBackend.clearActivePomodoro(),
  listPomodoroSessions: (): Promise<PomodoroSessionRecord[]> =>
    isTauriRuntime() ? tauriInvoke('list_pomodoro_sessions') : localBackend.listPomodoroSessions(),
  completePomodoroSession: (input: CompletePomodoroInput): Promise<CompletePomodoroResult> =>
    isTauriRuntime()
      ? tauriInvoke('complete_pomodoro_session', { input })
      : localBackend.completePomodoroSession(input),

  // City
  getCityState: (): Promise<CityState> =>
    isTauriRuntime() ? tauriInvoke('get_city_state') : localBackend.getCityState(),
  placeBuilding: (input: {
    buildingType: string;
    gridX: number;
    gridZ: number;
    rotation: number;
    costEnergy: number;
    costCoins: number;
    footprintW: number;
    footprintD: number;
  }): Promise<CityState> =>
    isTauriRuntime() ? tauriInvoke('place_building', { input }) : localBackend.placeBuilding(input),
  moveBuilding: (input: {
    id: string;
    gridX: number;
    gridZ: number;
    rotation: number;
    footprintW: number;
    footprintD: number;
  }): Promise<CityState> =>
    isTauriRuntime() ? tauriInvoke('move_building', { input }) : localBackend.moveBuilding(input),
  upgradeBuilding: (input: {
    id: string;
    costEnergy: number;
    costCoins: number;
    maxLevel: number;
  }): Promise<CityState> =>
    isTauriRuntime() ? tauriInvoke('upgrade_building', { input }) : localBackend.upgradeBuilding(input),
  removeBuilding: (id: string): Promise<CityState> =>
    isTauriRuntime() ? tauriInvoke('remove_building', { id }) : localBackend.removeBuilding(id),
  completeChapter: (input: {
    chapter: number;
    rewardEnergy: number;
    rewardCoins: number;
    rewardXp: number;
  }): Promise<CityState> =>
    isTauriRuntime() ? tauriInvoke('complete_chapter', { input }) : localBackend.completeChapter(input),

  // Settings & Backup
  getSettings: (): Promise<AppSettings> =>
    isTauriRuntime() ? tauriInvoke('get_settings') : localBackend.getSettings(),
  updateSettings: (settings: AppSettings): Promise<AppSettings> =>
    isTauriRuntime() ? tauriInvoke('update_settings', { settings }) : localBackend.updateSettings(settings),
  backupDatabase: (targetPath: string): Promise<void> =>
    tauriInvoke('backup_database', { targetPath }),
  restoreDatabase: (sourcePath: string): Promise<void> =>
    tauriInvoke('restore_database', { sourcePath }),
  exportFinanceCsv: (targetPath: string): Promise<void> =>
    tauriInvoke('export_finance_csv', { targetPath }),
};
