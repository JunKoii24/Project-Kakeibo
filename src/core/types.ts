export type NavTab = 'overview' | 'finance' | 'planner' | 'city' | 'settings';

export type ThemeMode = 'light' | 'dark' | 'system';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type TimeOfDay = 'auto' | 'day' | 'sunset' | 'night';

export interface AppSettings {
  theme: ThemeMode;
  language: string;
  initialBalance: number;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  deepFocusMinutes: number;
  rewardEnergyPerMin: number;
  rewardCoinsPerMin: number;
  rewardXpPerMin: number;
  autoSwitchPomodoro: boolean;
  lockCityDuringFocus: boolean;
  notificationsEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  fpsLimit: 30 | 60;
  ambientEffectsEnabled: boolean;
  ambientSoundEnabled: boolean;
  timeOfDay: TimeOfDay;
}

export interface Category {
  id: string;
  name: string;
  kind: 'income' | 'expense';
  color: string;
  isDefault: boolean;
}

export interface Transaction {
  id: string;
  kind: 'income' | 'expense';
  amount: number;
  categoryId: string;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: string;
}

export interface TransactionInput {
  kind: 'income' | 'expense';
  amount: number;
  categoryId: string;
  date: string;
  note: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
  status: 'active' | 'completed';
  createdAt: string;
}

export interface SavingsGoalInput {
  name: string;
  targetAmount: number;
  targetDate: string;
}

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly';

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  category: string;
  color: string;
  location: string;
  note: string;
  recurrence: RecurrenceType;
  reminderMinutes: number;
}

export interface CalendarEventInput {
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  category: string;
  color: string;
  location: string;
  note: string;
  recurrence: RecurrenceType;
  reminderMinutes: number;
}

export type AssignmentPriority = 'low' | 'medium' | 'high';
export type AssignmentStatus = 'todo' | 'in_progress' | 'done';

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  deadline: string; // ISO string or YYYY-MM-DDTHH:mm
  priority: AssignmentPriority;
  status: AssignmentStatus;
  description: string;
  estimatedMinutes: number;
  focusedMinutes: number;
  createdAt: string;
}

export interface AssignmentInput {
  title: string;
  subject: string;
  deadline: string;
  priority: AssignmentPriority;
  status: AssignmentStatus;
  description: string;
  estimatedMinutes: number;
}

export type PomodoroMode = 'focus' | 'short_break' | 'long_break' | 'deep_focus' | 'custom';

export interface ActivePomodoro {
  sessionId: string;
  mode: PomodoroMode;
  durationMinutes: number;
  startedAtMs: number;
  accumulatedPausedMs: number;
  pausedAtMs: number | null;
  status: 'running' | 'paused';
  linkedAssignmentId: string | null;
}

export interface PomodoroSessionRecord {
  id: string;
  mode: PomodoroMode;
  durationMinutes: number;
  completedAt: string;
  linkedAssignmentId: string | null;
  energyEarned: number;
  coinsEarned: number;
  xpEarned: number;
}

export interface CompletePomodoroInput {
  sessionId: string;
  mode: PomodoroMode;
  durationMinutes: number;
  linkedAssignmentId: string | null;
}

export interface CityBuilding {
  id: string;
  buildingType: string;
  gridX: number;
  gridZ: number;
  rotation: number; // 0 | 90 | 180 | 270
  level: number;
  createdAt: string;
}

export interface CityState {
  energy: number;
  coins: number;
  xp: number;
  currentChapter: number;
  completedChapters: number[];
  buildings: CityBuilding[];
}

export interface CompletePomodoroResult {
  rewarded: boolean;
  energyEarned: number;
  coinsEarned: number;
  xpEarned: number;
  cityState: CityState;
}
